/**
 * An excerpt often uses a name its page imports in another block (or another page of
 * the plugin imports). Without that import the name is `any` and nothing is checked,
 * so the import is added at the end of the file (lines do not move) and the project
 * is compiled again.
 */
import { appendFileSync } from "node:fs";
import { resolve } from "node:path";
import type { Binding, Diagnostic, KnownImports, Snippet } from "../interfaces/snippet-check";
import { packageOf } from "./snippet-diagnostics";

const IMPORT = /\bimport\s+(?:type\s+)?(?:(\w+)\s*,?\s*)?(?:\{([^}]*)\})?\s*(?:\*\s+as\s+(\w+)\s*)?from\s+["']([^"']+)["']/g;
/** Cannot find name 'x' (TS2304), with or without a suggestion (TS2552). */
const UNDECLARED = new Set([2304, 2552]);

/** Each name the imports of one snippet bind. */
function bindings(code: string): Binding[] {
	const found: Binding[] = [];
	for (const [, def, named, star, from = ""] of code.matchAll(IMPORT)) {
		const source = packageOf(from);
		if (def) found.push([def, `import ${def} from "${from}";`, source]);
		if (star) found.push([star, `import * as ${star} from "${from}";`, source]);
		for (const item of (named ?? "").split(",").map((part) => part.trim().replace(/^type\s+/, ""))) {
			const local = /^\w+(?:\s+as\s+(\w+))?$/.exec(item)?.[1] ?? item;
			if (/^\w+(?:\s+as\s+\w+)?$/.test(item)) found.push([local, `import { ${item} } from "${from}";`, source]);
		}
	}
	return found;
}

/** `const x`, `function x`, `interface X`, `type X =` (not the `type X` of an import). */
const DECLARED = /\b(?:(?:const|let|var|function|class|interface|enum)\s+(\w+)|type\s+(\w+)\s*(?:<[^;{}]*>)?\s*=)/g;
/** Pattern of `const { a, b: c } =` and `const [a, b] =`. */
const DESTRUCTURED = /\b(?:const|let|var)\s*[{[]([^;]*?)[}\]]\s*(?:=|:|of\b)/g;

/** Names an example declares itself (`const useStore = create()`): an import of the same name elsewhere says nothing about them. */
function declaredNames(snippets: Snippet[]): Set<string> {
	const names = new Set<string>();
	for (const { code } of snippets) {
		for (const [, name, type] of code.matchAll(DECLARED)) names.add(name ?? type ?? "");
		// In `b: c` the name declared is `c`: a name followed by `:` is the key.
		for (const [, pattern = ""] of code.matchAll(DESTRUCTURED)) for (const [name] of pattern.matchAll(/\b\w+\b(?!\s*:)/g)) names.add(name);
	}
	return names;
}

/**
 * Package import of each name, first seen. A name imported from a package here and from
 * a file of the project there (`auth` from a package, from `@/lib/auth`), or declared by
 * an example, is left out: it says nothing about an excerpt that does not import it.
 */
function agreed(found: Binding[], declared: Set<string>): Map<string, string> {
	const first = new Map<string, Binding>();
	const several = new Set<string>(declared);
	for (const binding of found) {
		const [name, , source] = binding;
		const known = first.get(name);
		if (!known) first.set(name, binding);
		else if (!known[2] || !source) several.add(name);
	}
	return new Map([...first.values()].filter(([name, , source]) => source && !several.has(name)).map(([name, statement]) => [name, statement]));
}

/**
 * Package imports of the examples, by page and for the whole set.
 *
 * @param snippets - Examples to compile
 */
export function knownImports(snippets: Snippet[]): KnownImports {
	const pages = new Map<string, Binding[]>();
	for (const { page, code } of snippets) pages.set(page, [...(pages.get(page) ?? []), ...bindings(code)]);
	const declared = declaredNames(snippets);
	return { byPage: new Map([...pages].map(([page, found]) => [page, agreed(found, declared)])), all: agreed([...pages.values()].flat(), declared) };
}

/**
 * Add the known import of each undeclared name to the file that uses it.
 *
 * @param project - Folder of the project (the compiler messages are relative to it)
 * @param files - Snippet of each file written
 * @param diagnostics - Messages of the last compile
 * @param known - Imports seen in the examples
 * @returns Number of files changed
 */
export function borrowImports(project: string, files: Map<string, Snippet>, diagnostics: Diagnostic[], known: KnownImports): number {
	const wanted = new Map<string, Set<string>>();
	for (const { file, code, message } of diagnostics) {
		const name = /'([^']+)'/.exec(message)?.[1];
		const path = resolve(project, file);
		const snippet = files.get(path);
		if (!UNDECLARED.has(code) || !name || !snippet) continue;
		const statement = known.byPage.get(snippet.page)?.get(name) ?? known.all.get(name);
		if (statement) wanted.set(path, (wanted.get(path) ?? new Set()).add(statement));
	}
	for (const [path, statements] of wanted) appendFileSync(path, `${[...statements].join("\n")}\n`);
	return wanted.size;
}
