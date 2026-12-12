/**
 * Find the npm packages named in the code of a Markdown file: install commands,
 * MCP server commands and package.json dependency maps.
 */
import type { CodeFragment, CodeToken, PackageMention, PackageSpec } from "../interfaces/package-check";
import { codeFragments } from "./markdown";
import { parseSpec, parseStarter } from "./package-spec";

/** `install` takes packages, `run` one package then its arguments, `create` one starter. */
const COMMAND =
	/(?<![\w@./-])(?:(?<install>npm (?:install|i|add)|pnpm (?:add|install|i)|yarn (?:global )?add|bun (?:add|install|i))|(?<run>npx|bunx|pnpx|npm (?:exec|x)|(?:pnpm|yarn) dlx|bun x)|(?<create>(?:npm|pnpm|yarn|bun) create|npm init))(?=\s)/g;
/** Rest of a command line, with its `\`-continued lines. */
const TAIL = /^(?:\\\r?\n|[^\n])*/;
const SERVER_COMMAND = /["']?command["']?\s*[:=]\s*["'](?:npx|bunx)["']\s*,?\s*["']?args["']?\s*[:=]\s*\[([^\]]*)/g;
const DEPENDENCIES = /"(?:dev|peer|optional)?dependencies"\s*:\s*\{([^{}]*)/gi;
/** Fields telling a package.json from another JSON block holding a `name`. */
const MANIFEST = /"(?:private|version|scripts|exports|dependencies)"\s*:/;

/** A command the text tells the reader not to type. */
const WARNED = /\b(?:do not|don't|never)(?: (?:run|use|type))? `[^`\n]*`/gi;

/** Start of an argument that ends the command: operator, redirect, comment, arrow. */
const END = /^(?:[&|;>#(]|\/\/|->|→|—|–)/;
const PACKAGE_FLAG = /^(?:-p|--package)$/;
const VALUE_FLAG = /^(?:--filter|-F|-C|--cwd|--dir|--prefix|--workspace|--registry|--tag|--cache|-c|--call)$/;

/** Arguments of a command, up to its end or a closing quote or bracket around it. */
function shellTokens(tail: string, offset: number): CodeToken[] {
	const tokens: CodeToken[] = [];
	for (const match of tail.matchAll(/\S+/g)) {
		const raw = match[0];
		if (raw === "\\") continue;
		if (END.test(raw)) break;
		const quoted = /^(["'])(.*)\1$/.exec(raw)?.[2];
		const text = quoted ?? raw.replace(/@?["'`;,)\]}].*$/, "");
		tokens.push({ text, offset: offset + match.index });
		if (quoted === undefined && text !== raw) break;
	}
	return tokens;
}

/** Arguments holding a package: all of them, or for a run command `-p` values, else the first. */
function packageTokens(tokens: CodeToken[], runs: boolean): CodeToken[] {
	const args: CodeToken[] = [];
	const flagged: CodeToken[] = [];
	let skip = false;
	for (const [i, token] of tokens.entries()) {
		const next = tokens[i + 1];
		const value = /^--package=(.+)$/.exec(token.text)?.[1];
		if (skip) skip = false;
		else if (value) flagged.push({ ...token, text: value });
		else if (runs && next && PACKAGE_FLAG.test(token.text)) skip = flagged.push(next) > 0;
		else if (VALUE_FLAG.test(token.text)) skip = true;
		else if (!token.text.startsWith("-")) args.push(token);
	}
	if (!runs) return args;
	return flagged.length > 0 ? flagged : args.slice(0, 1);
}

/** Mentions of one fragment, with the line of each name. */
function fragmentMentions({ text, line }: CodeFragment): PackageMention[] {
	const found: (PackageSpec & { offset: number })[] = [];
	const add = (offset: number, spec: PackageSpec | undefined) => spec && found.push({ ...spec, offset });

	for (const match of text.matchAll(COMMAND)) {
		const start = match.index + match[0].length;
		const tail = TAIL.exec(text.slice(start))?.[0] ?? "";
		const parse = match.groups?.create ? parseStarter : parseSpec;
		for (const token of packageTokens(shellTokens(tail, start), !match.groups?.install)) add(token.offset, parse(token.text));
	}
	for (const match of text.matchAll(SERVER_COMMAND)) {
		const list = match[1] ?? "";
		const start = match.index + match[0].length - list.length;
		const tokens = [...list.matchAll(/["']([^"']*)["']/g)].map((m) => ({ text: m[1] ?? "", offset: start + m.index }));
		for (const token of packageTokens(tokens, true)) add(token.offset, parseSpec(token.text));
	}
	for (const match of text.matchAll(DEPENDENCIES)) {
		const map = match[1] ?? "";
		const start = match.index + match[0].length - map.length;
		for (const entry of map.matchAll(/"([^"]+)"\s*:\s*"([^"]*)"/g)) {
			add(start + entry.index, parseSpec([entry[1], entry[2]].filter(Boolean).join("@")));
		}
	}
	return found
		.sort((a, b) => a.offset - b.offset)
		.map(({ offset, ...spec }) => ({ ...spec, line: line + text.slice(0, offset).split("\n").length - 1 }));
}

/**
 * npm packages named in the code of a Markdown file, in reading order. Names the
 * file gives to its own package.json examples are local and left out.
 *
 * @param markdown - Markdown source
 */
export function packageMentions(markdown: string): PackageMention[] {
	const fragments = codeFragments(markdown.replace(WARNED, ""));
	const manifests = fragments.filter(({ text }) => MANIFEST.test(text));
	const local = new Set(manifests.flatMap(({ text }) => [...text.matchAll(/"name"\s*:\s*"([^"]+)"/g)].map((m) => m[1])));
	return fragments.flatMap(fragmentMentions).filter(({ name }) => !local.has(name));
}
