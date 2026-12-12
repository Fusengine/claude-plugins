/**
 * Read one package spec (`react@^19`, `@scope/pkg`, `alias@npm:real@1`).
 */
import type { PackageSpec } from "../interfaces/package-check";

const SPEC = /^((?:@[a-z0-9~_][a-z0-9._~-]*\/)?[a-z0-9~_][a-z0-9._~-]*)(?:@(.+))?$/;
/** Ranges that point outside the npm registry. */
const ELSEWHERE = /^(?:(?:workspace|file|link|portal|jsr|git|git\+\w+|github|https?):|\.{0,2}\/)/;
/** Names used as examples: `your-package`, `@myorg/ui`, `pkg-a`... */
const PLACEHOLDER =
	/^@?(?:your|my|some|example)(?:-|org\b|company\b|scope\b)|^@(?:scope|org|company|user|example)\/|^(?:pkg|package|foo|bar|baz)(?:-(?:name|[a-z]))?$/;

/**
 * Package named by a spec, or undefined for a path, URL, variable or placeholder.
 *
 * @param spec - Text as written in the command or the dependency map
 */
export function parseSpec(spec: string): PackageSpec | undefined {
	const [, name = "", range] = SPEC.exec(spec) ?? [];
	if (!name || name.endsWith(".tgz") || PLACEHOLDER.test(name)) return undefined;
	if (range?.startsWith("npm:")) return parseSpec(range.slice(4));
	if (range && ELSEWHERE.test(range)) return undefined;
	return range ? { name, range } : { name };
}

/**
 * Package run by `npm create <starter>`: `hono` -> `create-hono`, `@a/b` -> `@a/create-b`.
 *
 * @param spec - Starter as written in the command
 */
export function parseStarter(spec: string): PackageSpec | undefined {
	if (/^@[^/]+$/.test(spec)) return parseSpec(spec.replace(/^(@[^@]+)/, "$1/create"));
	return parseSpec(spec.replace(/^(@[^/]+\/)?/, "$1create-"));
}
