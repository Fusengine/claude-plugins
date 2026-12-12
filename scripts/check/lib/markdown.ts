/**
 * Markdown reading helpers: pure functions on the text of one file.
 */
import type { CodeFragment } from "../interfaces/package-check";
import type { Frontmatter } from "../interfaces/skill-check";

const FRONTMATTER = /^---\r?\n([\s\S]*?)\r?\n---[ \t]*(?:\r?\n|$)/;
const FENCE = /^[\s>]*(?:(?:[-*+]|\d+[.)])\s+)?(`{3,}|~{3,})(.*)$/;
const INLINE_CODE = /(?<!`)(`+)(?!`)([^\n]*?)(?<!`)\1(?!`)/g;
/** `](target)` with an optional title; one level of parentheses allowed in the target. */
const INLINE_LINK = /\]\(\s*(?:<([^>\n]+)>|((?:[^()\s<]|\([^()\s]*\))+))(?:\s+(?:"[^"]*"|'[^']*'))?\s*\)/g;
const LINK_DEFINITION = /^ {0,3}\[(?!\^)[^\]\n]+\]:[ \t]*<?([^\s>]+)>?(?:[ \t]+(?:"[^"\n]*"|'[^'\n]*'))?[ \t]*$/gm;
const NOT_RELATIVE = /^(?:[a-z][a-z0-9+.-]*:|#|\/)/i;
const EMPHASIS =
	/\b(?:NEVER|ALWAYS|MUST|NOT|ONLY|ANY|ALL|EVERY|BEFORE|IMPORTANT|CRITICAL|MANDATORY|FORBIDDEN|REQUIRED|ABSOLUTE(?:LY)?|STRICT(?:LY)?|ZERO TOLERANCE|NON-NEGOTIABLE)\b/g;

/** Split a file into its prose, where fenced blocks are blank lines, and the blocks. */
function splitFences(text: string): { prose: string[]; blocks: CodeFragment[] } {
	let fence = "";
	const blocks: CodeFragment[] = [];
	let body: string[] = [];
	const prose = text.split(/\r?\n/).map((line, index) => {
		const [, marks = "", info = ""] = FENCE.exec(line) ?? [];
		if (fence) {
			if (!marks.startsWith(fence) || info.trim()) body.push(line);
			else {
				blocks.push({ text: body.join("\n"), line: index + 1 - body.length });
				fence = "";
			}
			return "";
		}
		if (!marks || (marks[0] === "`" && info.includes("`"))) return line;
		fence = marks;
		body = [];
		return "";
	});
	if (fence) blocks.push({ text: body.join("\n"), line: prose.length + 1 - body.length });
	return { prose, blocks };
}

/** Blank fenced blocks, inline code spans and HTML comments: none is read as content. */
function stripCode(text: string): string {
	return splitFences(text).prose.join("\n").replace(INLINE_CODE, "").replace(/<!--[\s\S]*?-->/g, "");
}

/**
 * Code of a file in reading order: fenced blocks and inline code spans.
 *
 * @param text - Markdown source
 */
export function codeFragments(text: string): CodeFragment[] {
	const { prose, blocks } = splitFences(text);
	const spans = prose.flatMap((line, index) => [...line.matchAll(INLINE_CODE)].map((m) => ({ text: m[2] ?? "", line: index + 1 })));
	return [...blocks, ...spans].sort((a, b) => a.line - b.line);
}

/** Decode `%20`-style escapes; a stray `%` is kept as written. */
function decode(target: string): string {
	try {
		return decodeURIComponent(target);
	} catch {
		return target;
	}
}

/**
 * Relative link targets outside code, without fragment or query. URLs, anchors and
 * site-absolute links (`/orm/...`, as in copied vendor docs) are left out.
 *
 * @param text - Markdown source
 */
export function relativeLinks(text: string): string[] {
	const body = stripCode(text);
	const targets = [
		...[...body.matchAll(INLINE_LINK)].map((m) => m[1] ?? m[2] ?? ""),
		...[...body.matchAll(LINK_DEFINITION)].map((m) => m[1] ?? ""),
	];
	return targets
		.filter((target) => !NOT_RELATIVE.test(target))
		.map((target) => decode(target.replace(/[#?].*$/, "")))
		.filter(Boolean);
}

/**
 * True when a file opens with a frontmatter key, so not with a `---` separator.
 *
 * @param text - Markdown source
 */
export function opensFrontmatter(text: string): boolean {
	return /^---\r?\n[\w-]+[ \t]*:/.test(text);
}

/** File line of the first top-level entry that does not parse alone (Bun gives no position). */
function invalidLine(block: string): number {
	let line = 2;
	for (const entry of block.split(/\r?\n(?=[^\s#-])/)) {
		try {
			Bun.YAML.parse(entry);
		} catch {
			return line;
		}
		line += entry.split("\n").length;
	}
	return 1;
}

/**
 * Parse the leading `---` YAML block.
 *
 * @param text - Markdown source
 */
export function parseFrontmatter(text: string): Frontmatter {
	const block = FRONTMATTER.exec(text)?.[1];
	if (block === undefined) return { error: "missing or unclosed frontmatter", line: 1 };
	try {
		const data: unknown = Bun.YAML.parse(block);
		if (typeof data !== "object" || data === null || Array.isArray(data)) {
			return { error: "frontmatter is not a mapping", line: 1 };
		}
		return { data: data as Record<string, unknown> };
	} catch (error) {
		return { error: `invalid YAML: ${(error as Error).message}`, line: invalidLine(block) };
	}
}

/**
 * Count emphasis words written in capitals outside code. Acronyms are not in the
 * list; a severity label such as CRITICAL is counted, so read the number as a hint.
 *
 * @param text - Markdown source
 */
export function countEmphasis(text: string): number {
	return stripCode(text).match(EMPHASIS)?.length ?? 0;
}
