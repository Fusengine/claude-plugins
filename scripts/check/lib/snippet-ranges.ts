/**
 * Version text the plugin pages write next to package names. A page is untrusted
 * input: only a plain npm version, range or tag is ever handed to the installer.
 * Anything else (`account/repo`, `git+...`, `file:`, `link:`, `http:`, `npm:` alias,
 * `workspace:`, a path) would make the installer fetch from somewhere else than the
 * registry, so the package is refused and reported as not checked.
 */
import { readFileSync } from "node:fs";
import { join } from "node:path";
import type { StatedRanges } from "../interfaces/snippet-check";
import { packageMentions } from "./package-mentions";
import { markdownFiles } from "./plugin-files";

/** A dist-tag (`latest`, `next`), or a version or range made of digits, `x`, `*`, comparators, `^`, `~`, `||`, `-`, `+`. */
const PLAIN_RANGE = /^(?:[A-Za-z][\w.-]*|[\^~<>=v*xX\d][\w.^~<>=|*+\s-]*)$/;
/** `x.tgz` reads like a tag, but Bun opens it as a tarball file. */
const TARBALL = /\.(?:tgz|tar|tar\.gz)$/i;
/** `name@<source>:...` written on a page: the installer would leave the registry for it. */
const OTHER_SOURCE =
	/(?<![\w@./-])((?:@[a-z0-9~_][\w.~-]*\/)?[a-z0-9~_][\w.~-]*)@((?:file|link|portal|git(?:\+\w+)?|github|https?|workspace|jsr|npm):[^\s"'`)\]]*)/gi;

/**
 * True when the text is a plain npm version, range or tag.
 *
 * @param text - Version text as written on a page
 */
export function isPlainRange(text: string): boolean {
	const range = text.trim();
	return PLAIN_RANGE.test(range) && !TARBALL.test(range);
}

/**
 * Version ranges written next to each package name in the plugin pages, and the names
 * written with a version text that is not plain (kept with that text, for the report).
 *
 * @param pluginDir - Plugin folder
 */
export function statedRanges(pluginDir: string): StatedRanges {
	const found: StatedRanges = { ranges: new Map(), refused: new Map() };
	const refuse = (name: string, text: string) => found.refused.set(name, text);
	for (const file of markdownFiles(pluginDir)) {
		const markdown = readFileSync(join(pluginDir, file), "utf8");
		for (const [, name = "", text = ""] of markdown.matchAll(OTHER_SOURCE)) refuse(name, text);
		for (const { name, range } of packageMentions(markdown)) {
			if (!range) continue;
			if (isPlainRange(range)) found.ranges.set(name, [...(found.ranges.get(name) ?? []), range.trim()]);
			else refuse(name, range);
		}
	}
	for (const name of found.refused.keys()) found.ranges.delete(name);
	return found;
}

/**
 * Version range to install: the highest major among those written, else the latest.
 *
 * @param ranges - Plain ranges the plugin writes for one package
 */
export function pickRange(ranges: string[]): string {
	const major = (range: string) => Number(/\d+/.exec(range)?.[0] ?? -1);
	return ranges.reduce((best, range) => (major(range) > major(best) ? range : best), "latest");
}
