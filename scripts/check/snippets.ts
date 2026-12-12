#!/usr/bin/env bun
/**
 * Compile the TypeScript and JavaScript examples of the plugins' Markdown pages
 * against the published packages they import. Finds what link and package checks
 * cannot: a method, option or prop that does not exist, a wrong argument.
 *
 * Usage (from the repo root):
 *   bun scripts/check/snippets.ts                          all plugins
 *   bun scripts/check/snippets.ts nextjs-expert            given plugins (folder names)
 *   bun scripts/check/snippets.ts nextjs-expert:nextjs-zustand
 *                                                          one skill of a plugin
 *   bun scripts/check/snippets.ts --details                also the packages and versions
 *                                                          installed, the skipped blocks,
 *                                                          the cache folder and its size
 *
 * What is compiled: fenced ts, tsx, js and jsx blocks. The blocks of a page that start
 * with `// path/file.ts` are files of one project, so they import each other; `@/` and
 * `~/` point at the page root. A block starting with `// fragment` cannot compile on
 * purpose: it is skipped, counted, and listed with --details.
 * A name an excerpt uses without importing it (`useForm`) gets the import another block of
 * the same page, else of the compiled pages, shows: without it the name is `any` and
 * nothing is checked.
 * What is reported: only what proves an example wrong (unknown import, member, option or
 * prop, wrong argument count or type). A name the excerpt leaves undeclared is not one.
 * A block that does not parse (`const x = { ... }`) is listed as "not parsed" and not
 * judged: complete it, or mark it `// fragment`.
 * Output: plugin/page.md:line, the compiler message, then a total.
 *
 * Packages: those the examples import, at the version range the plugin states in its
 * install commands (the highest major), else the latest. Installed once with
 * `bun install --ignore-scripts` in <cache>/<plugin> (default ~/.cache/claude-plugins-check,
 * SNIPPETS_CACHE overrides), never in the repository, and reused while the list is the
 * same. A package that is not on the registry or cannot be installed is "not checked".
 *
 * Exit code: 0 clean, 1 at least one wrong example, 2 unknown plugin, skill or option, or
 * some examples not judged (packages not checked, blocks not parsed, compiler failure).
 * PLUGINS_DIR and NPM_REGISTRY override the folder and the registry (used by the tests).
 *
 * Not covered here: .astro files (`astro check` reads those), `prisma` schema blocks
 * (`prisma validate`, `prisma format`), other languages (sh, json, yaml, php, swift...),
 * and links or package names (skills.ts, packages.ts).
 */
import { existsSync } from "node:fs";
import { homedir } from "node:os";
import { join } from "node:path";
import { readArguments, stop } from "./lib/arguments";
import { checkSnippets } from "./lib/check-snippets";
import { selectedPlugins } from "./lib/plugin-files";

const cache = process.env.SNIPPETS_CACHE || join(process.env.XDG_CACHE_HOME || join(homedir(), ".cache"), "claude-plugins-check");
const registry = process.env.NPM_REGISTRY || "https://registry.npmjs.org";
const { values, options } = readArguments(["--details"]);
const asked = values.map((value) => value.split(":") as [string, string?]);
/** Skills asked per plugin; a plugin named alone has none, so all of it is checked. */
const skills = new Map<string, string[]>();
for (const [plugin, skill] of asked) {
	const before = skills.get(plugin);
	skills.set(plugin, skill && before?.length !== 0 ? [...(before ?? []), skill] : []);
}
const plugins = selectedPlugins([...skills.keys()]);
for (const { name, dir } of plugins) {
	const unknown = (skills.get(name) ?? []).filter((skill) => !existsSync(join(dir, "skills", skill)));
	if (unknown.length > 0) stop(`Unknown skill of ${name}: ${unknown.join(", ")}`);
}

let defects = 0;
let notChecked = 0;
let unparsed = 0;
let blocks = 0;
let skipped = 0;
for (const { name, dir } of plugins) {
	const report = await checkSnippets(name, dir, { cache, registry, skills: skills.get(name) ?? [] });
	for (const { place, code, message } of report.defects) console.log(`${place}  TS${code} ${message}`);
	for (const { place, code, message } of report.unparsed) console.log(`not parsed ${place}  TS${code} ${message}`);
	for (const { name: pkg, reason } of report.notChecked) console.log(`not checked ${pkg}  (${name}: ${reason})`);
	if (options.has("--details")) {
		console.log(`${name}: installed ${Object.entries(report.versions).map(([pkg, version]) => `${pkg}@${version}`).join(" ") || "nothing"}`);
		for (const snippet of report.skipped) console.log(`${name}: skipped fragment ${snippet.page}:${snippet.line}`);
	}
	defects += report.defects.length;
	notChecked += report.notChecked.length;
	unparsed += report.unparsed.length;
	blocks += report.blocks;
	skipped += report.skipped.length;
}
if (options.has("--details")) {
	const size = Bun.spawnSync(["du", "-sh", cache]).stdout.toString().split("\t")[0] || "empty";
	console.log(`Cache: ${cache} (${size.trim()})`);
}
console.log(
	`Wrong examples: ${defects}, packages not checked: ${notChecked}, blocks not parsed: ${unparsed} (${blocks} blocks compiled, ${skipped} fragments skipped)`,
);
process.exit(defects > 0 ? 1 : notChecked + unparsed > 0 ? 2 : 0);
