/**
 * Compile the code examples of a plugin against the published packages they import.
 */
import { readFileSync } from "node:fs";
import { isBuiltin } from "node:module";
import { join, resolve } from "node:path";
import type { Diagnostic, Snippet, SnippetDefect, SnippetOptions, SnippetReport, UncheckedPackage } from "../interfaces/snippet-check";
import { parseSpec } from "./package-spec";
import { markdownFiles } from "./plugin-files";
import { lookupPackage } from "./registry";
import { snippetsOf } from "./snippet-blocks";
import { compile } from "./snippet-compile";
import { COMPILER_VERSION, ensureCompiler } from "./snippet-compiler";
import { isDefect, packageOf, parseDiagnostics } from "./snippet-diagnostics";
import { borrowImports, knownImports } from "./snippet-imports";
import { bunInstaller, ensureInstalled, installedBefore, versionsOf } from "./snippet-install";
import { removeUnparsed, writeProject } from "./snippet-project";
import { pickRange, statedRanges } from "./snippet-ranges";

const PARALLEL = 12;
/** A file name written where a package is expected (`import "db.ts"`) is not a package. */
const FILE_LIKE = /\.(?:[cm]?[tj]sx?|json|css)$/;
/** `from "x"`, `import "x"`, `import("x")`, `require("x")`, `vi.mock("x")`; not a method call: `db.from("users")`. */
const IMPORT = /(?:(?<!\.)\bfrom\s*|\b(?:import|require|mock)\s*\(?\s*)["']([^"']+)["']/g;
/** Packages the script itself depends on: a page cannot write another version for them. */
const RESERVED = new Map([
	["typescript", COMPILER_VERSION],
	["@types/node", "latest"],
	["@types/react", "latest"],
	["@types/react-dom", "latest"],
]);
const REASON = { missing: "not on the registry (packages.ts reports it)", private: "private scope or workspace name" };

/** Packages the examples import: not a path, an alias, a Node module or a placeholder. */
function importedPackages(snippets: Snippet[]): string[] {
	const names = snippets.flatMap(({ code }) => [...code.matchAll(IMPORT)].map((match) => packageOf(match[1] ?? "")));
	return [...new Set(names)].filter((name): name is string => !!name && !isBuiltin(name) && !FILE_LIKE.test(name) && !!parseSpec(name)).sort();
}

/** A compiler message placed on its line of the Markdown page. */
function placed(plugin: string, snippet: Snippet, { line, code, message }: Diagnostic): SnippetDefect {
	return { place: `${plugin}/${snippet.page}:${snippet.line + line - 1}`, code, message };
}

/**
 * Compile the examples of a plugin. Packages that cannot be installed are returned in
 * `notChecked`, blocks that do not parse in `unparsed`: those examples are not judged.
 *
 * @param plugin - Plugin name, for the places in the report
 * @param pluginDir - Plugin folder
 * @param options - Cache folder, registry, compiler and installer
 */
export async function checkSnippets(plugin: string, pluginDir: string, options: SnippetOptions): Promise<SnippetReport> {
	const { registry, skills = [], install = bunInstaller(registry) } = options;
	const dir = resolve(options.cache, plugin);
	const report: SnippetReport = { defects: [], unparsed: [], blocks: 0, skipped: [], notChecked: [], versions: {} };
	const pages = markdownFiles(pluginDir).filter((file) => skills.length === 0 || skills.some((skill) => file.startsWith(`skills/${skill}/`)));
	const snippets: Snippet[] = [];
	for (const page of pages) {
		const found = snippetsOf(page, readFileSync(join(pluginDir, page), "utf8"));
		snippets.push(...found.snippets);
		report.skipped.push(...found.skipped);
	}
	if (snippets.length === 0) return report;

	const unchecked = (name: string, reason: string) => report.notChecked.push({ name, reason } satisfies UncheckedPackage);
	// The compiler comes first and never from a page: the pinned `typescript`, run by its real path.
	const compiler = options.tsc ? { tsc: options.tsc } : await ensureCompiler(options.cache, install);
	if ("error" in compiler) {
		unchecked("typescript", `compiler install failed: ${compiler.error}`);
		return report;
	}

	const { ranges, refused } = statedRanges(pluginDir);
	const before = installedBefore(dir);
	const wanted: Record<string, string> = { "@types/node": "latest" };
	const imports = importedPackages(snippets);
	const queue = imports.values();
	await Promise.all(
		Array.from({ length: PARALLEL }, async () => {
			for (const name of queue) {
				if (parseSpec(name)?.name !== name) {
					unchecked(name, "not a package name");
					continue;
				}
				const reserved = RESERVED.get(name);
				const source = refused.get(name);
				if (reserved) {
					wanted[name] = reserved;
					continue;
				}
				if (source) {
					unchecked(name, `written as ${name}@${source} on a page: not a plain npm version, range or tag`);
					continue;
				}
				const status = Object.hasOwn(before, name) ?({ state: "found" } as const) : await lookupPackage(name, registry);
				if (status.state === "found") wanted[name] = pickRange(ranges.get(name) ?? []);
				else unchecked(name, status.state === "unchecked" ? status.reason : REASON[status.state]);
			}
		}),
	);
	if (imports.some((name) => name === "react" || name === "react-dom")) {
		const types = pickRange(ranges.get("react") ?? []);
		for (const name of ["@types/react", "@types/react-dom"]) wanted[name] = /^\D*\d/.test(types) ? `^${/\d+/.exec(types)?.[0]}` : "latest";
	}

	const failure = await ensureInstalled(dir, wanted, install);
	if (failure) {
		for (const name of Object.keys(wanted)) if (!report.notChecked.some((p) => p.name === name)) unchecked(name, `install failed: ${failure}`);
		return report;
	}
	report.versions = versionsOf(dir, Object.keys(wanted));
	const project = join(dir, "work");
	const files = writeProject(project, snippets);
	const { tsc } = compiler;
	const messages = async (...flags: string[]) => parseDiagnostics(await compile(tsc, project, dir, flags));
	let diagnostics: Diagnostic[];
	try {
		report.unparsed = removeUnparsed(project, files, await messages("--noCheck")).map(([snippet, error]) => placed(plugin, snippet, error));
		diagnostics = await messages();
		if (borrowImports(project, files, diagnostics, knownImports(snippets)) > 0) diagnostics = await messages();
	} catch (error) {
		unchecked("typescript", `compiler failed: ${(error as Error).message}`);
		return report;
	}
	report.blocks = files.size;
	const installed = new Set(Object.keys(wanted));
	const seen = new Set<string>();
	for (const diagnostic of diagnostics) {
		const snippet = files.get(resolve(project, diagnostic.file));
		// Past the block: a borrowed import, already reported on the page that shows it.
		if (!snippet || diagnostic.line > snippet.code.split("\n").length || !isDefect(diagnostic, installed)) continue;
		const defect = placed(plugin, snippet, diagnostic);
		const key = `${defect.place} ${defect.code}`;
		if (seen.has(key)) continue;
		seen.add(key);
		report.defects.push(defect);
	}
	return report;
}
