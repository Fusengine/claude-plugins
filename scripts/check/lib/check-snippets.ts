/**
 * Compile the code examples of a plugin against the published packages they import.
 */
import { readFileSync } from "node:fs";
import { isBuiltin } from "node:module";
import { join, resolve } from "node:path";
import type { Diagnostic, Snippet, SnippetDefect, SnippetOptions, SnippetReport, UncheckedPackage } from "../interfaces/snippet-check";
import { packageMentions } from "./package-mentions";
import { parseSpec } from "./package-spec";
import { markdownFiles } from "./plugin-files";
import { lookupPackage } from "./registry";
import { snippetsOf } from "./snippet-blocks";
import { compile } from "./snippet-compile";
import { isDefect, packageOf, parseDiagnostics } from "./snippet-diagnostics";
import { borrowImports, knownImports } from "./snippet-imports";
import { bunInstall, ensureInstalled, installedBefore, versionsOf } from "./snippet-install";
import { removeUnparsed, writeProject } from "./snippet-project";

const PARALLEL = 12;
/** A file name written where a package is expected (`import "db.ts"`) is not a package. */
const FILE_LIKE = /\.(?:[cm]?[tj]sx?|json|css)$/;
/** `from "x"`, `import "x"`, `import("x")`, `require("x")`, `vi.mock("x")`; not a method call: `db.from("users")`. */
const IMPORT = /(?:(?<!\.)\bfrom\s*|\b(?:import|require|mock)\s*\(?\s*)["']([^"']+)["']/g;
const REASON = { missing: "not on the registry (packages.ts reports it)", private: "private scope or workspace name" };

/** Packages the examples import: not a path, an alias, a Node module or a placeholder. */
function importedPackages(snippets: Snippet[]): string[] {
	const names = snippets.flatMap(({ code }) => [...code.matchAll(IMPORT)].map((match) => packageOf(match[1] ?? "")));
	return [...new Set(names)].filter((name): name is string => !!name && !isBuiltin(name) && !FILE_LIKE.test(name) && !!parseSpec(name)).sort();
}

/** Version range the plugin states for a package: the highest major written, else the latest. */
function statedRange(ranges: string[]): string {
	const major = (range: string) => Number(/\d+/.exec(range)?.[0] ?? -1);
	return ranges.reduce((best, range) => (major(range) > major(best) ? range : best), "latest");
}

/** Ranges written next to each package name in the install commands of the plugin pages. */
function statedRanges(pluginDir: string): Map<string, string[]> {
	const ranges = new Map<string, string[]>();
	for (const file of markdownFiles(pluginDir)) {
		for (const { name, range } of packageMentions(readFileSync(join(pluginDir, file), "utf8"))) {
			if (range) ranges.set(name, [...(ranges.get(name) ?? []), range]);
		}
	}
	return ranges;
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
	const { registry, skills = [], install = bunInstall } = options;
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

	const ranges = statedRanges(pluginDir);
	const before = installedBefore(dir);
	const wanted: Record<string, string> = { typescript: "latest", "@types/node": "latest" };
	const unchecked = (name: string, reason: string) => report.notChecked.push({ name, reason } satisfies UncheckedPackage);
	const imports = importedPackages(snippets);
	const queue = imports.values();
	await Promise.all(
		Array.from({ length: PARALLEL }, async () => {
			for (const name of queue) {
				const status = name in before ? ({ state: "found" } as const) : await lookupPackage(name, registry);
				if (status.state === "found") wanted[name] = statedRange(ranges.get(name) ?? []);
				else unchecked(name, status.state === "unchecked" ? status.reason : REASON[status.state]);
			}
		}),
	);
	if (imports.some((name) => name === "react" || name === "react-dom")) {
		const types = statedRange(ranges.get("react") ?? []);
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
	const tsc = options.tsc ?? [join(dir, "node_modules/.bin/tsc")];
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
