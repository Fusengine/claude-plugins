/**
 * Lay the examples of a plugin out as a project the compiler can read: one folder
 * per page, so the blocks of a page that name their file import each other.
 */
import { mkdirSync, rmSync, writeFileSync } from "node:fs";
import { dirname, extname, join, relative, resolve } from "node:path";
import type { Diagnostic, Snippet } from "../interfaces/snippet-check";

/** `from "@/x"`, `import("~/x")`, `mock("@/x")`: the page root is the alias target. */
const ALIAS_IMPORT = /((?:from|import|require|mock)\s*\(?\s*)(["'])[@~]\//g;
/** JSX in a block labelled ts or js: it needs the x extension to be read. */
const JSX = /<\/\w|\/>|<>/;
/** A page augmenting a library must not change the types seen by the other pages. */
const AUGMENTATION = /\bdeclare module (["'])([^"']+)\1/g;
/** Ambient names for assets a page imports without showing their declaration. */
const AMBIENT = ["css", "scss", "svg", "png", "jpg", "webp", "ico"].map((ext) => `declare module "*.${ext}";`).join("\n");

/**
 * File of a block inside its page folder. A name already taken gets the block line;
 * `taken` is in lower case, since `X.ts` and `x.ts` are one file on macOS.
 */
function fileOf(snippet: Snippet, taken: Set<string>): string {
	const jsx = JSX.test(snippet.code) ? (snippet.lang.startsWith("t") ? "tsx" : "jsx") : snippet.lang;
	const plain = snippet.named ?? `block-L${snippet.line}.${jsx}`;
	const rename = (path: string) => `${path.slice(0, path.length - extname(path).length)}__L${snippet.line}${extname(path)}`;
	return taken.has(plain.toLowerCase()) ? rename(plain) : plain;
}

/**
 * Write the examples under a folder, emptied first.
 *
 * @param dir - Project folder
 * @param snippets - Examples to compile
 * @returns Snippet of each file written, by absolute path
 */
export function writeProject(dir: string, snippets: Snippet[]): Map<string, Snippet> {
	rmSync(dir, { recursive: true, force: true });
	mkdirSync(dir, { recursive: true });
	writeFileSync(join(dir, "ambient.d.ts"), `${AMBIENT}\n`);
	const files = new Map<string, Snippet>();
	const taken = new Map<string, Set<string>>();
	for (const snippet of snippets) {
		const pageDir = join(dir, snippet.page.replace(/[^\w.-]/g, "_"));
		const names = taken.get(pageDir) ?? new Set<string>();
		taken.set(pageDir, names);
		const rel = fileOf(snippet, names);
		names.add(rel.toLowerCase());
		const file = join(pageDir, rel);
		const toRoot = relative(dirname(file), pageDir) || ".";
		const code = snippet.code.replace(ALIAS_IMPORT, `$1$2${toRoot}/`).replace(AUGMENTATION, 'declare module $1$2__local$1');
		mkdirSync(dirname(file), { recursive: true });
		writeFileSync(file, `${code}\nexport {};\n`);
		files.set(file, snippet);
	}
	return files;
}

/**
 * Remove the files that do not parse from the project, so the others are checked.
 *
 * @param project - Folder of the project (the compiler messages are relative to it)
 * @param files - Snippet of each file written; the removed ones are taken out
 * @param diagnostics - Parse errors
 * @returns Each removed snippet with its first parse error
 */
export function removeUnparsed(project: string, files: Map<string, Snippet>, diagnostics: Diagnostic[]): [Snippet, Diagnostic][] {
	const removed: [Snippet, Diagnostic][] = [];
	for (const diagnostic of diagnostics) {
		const path = resolve(project, diagnostic.file);
		const snippet = files.get(path);
		if (!snippet) continue;
		rmSync(path);
		files.delete(path);
		removed.push([snippet, diagnostic]);
	}
	return removed;
}
