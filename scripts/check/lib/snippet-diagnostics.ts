/**
 * Compiler messages: read them, keep the ones that prove a wrong example.
 */
import type { Diagnostic } from "../interfaces/snippet-check";

const MESSAGE = /^(.+?)\((\d+),\d+\): error TS(\d+): (.*)$/;
const MAX_MESSAGE = 240;

/**
 * Codes that prove an example wrong: unknown import or member, unknown option or prop,
 * wrong argument count or type. Undeclared names (TS2304...) are what an excerpt leaves
 * out, so they are not here.
 */
const WRONG_EXAMPLE = new Set([
	1192, 2305, 2307, 2322, 2339, 2344, 2345, 2349, 2351, 2353, 2551, 2554, 2555, 2559, 2561, 2614, 2694, 2724, 2739, 2740, 2741, 2769, 2820,
]);

/**
 * Package named by a module specifier, or undefined for a path, alias, Node or
 * virtual module (`./x`, `@/x`, `node:fs`, `astro:content`).
 *
 * @param specifier - Module as written in the import
 */
export function packageOf(specifier: string): string | undefined {
	if (/^(?:[./~#$]|@\/|[a-z]+:)/.test(specifier)) return undefined;
	const parts = specifier.split("/");
	return specifier.startsWith("@") ? parts.slice(0, 2).join("/") : parts[0];
}

/**
 * Read the compiler output (`--pretty false`): file, line, code, message with its
 * indented continuation lines.
 *
 * @param output - Standard output of the compiler
 */
export function parseDiagnostics(output: string): Diagnostic[] {
	const found: Diagnostic[] = [];
	for (const line of output.split(/\r?\n/)) {
		const [, file = "", row = "0", code = "0", message = ""] = MESSAGE.exec(line) ?? [];
		const last = found.at(-1);
		if (file) found.push({ file, line: Number(row), code: Number(code), message });
		else if (last && /^\s+\S/.test(line)) last.message = `${last.message} ${line.trim()}`.slice(0, MAX_MESSAGE);
	}
	return found;
}

/**
 * True when a message proves the example wrong. An unresolved import counts only for
 * a package that was installed: a relative or alias import points at a file the page
 * does not show, and a package that could not be installed is "not checked".
 *
 * @param diagnostic - Compiler message
 * @param installed - Names of the installed packages
 */
export function isDefect({ code, message }: Diagnostic, installed: ReadonlySet<string>): boolean {
	if (!WRONG_EXAMPLE.has(code)) return false;
	if (code !== 2307) return true;
	const specifier = /'([^']+)'/.exec(message)?.[1] ?? "";
	const name = packageOf(specifier);
	return name !== undefined && installed.has(name);
}
