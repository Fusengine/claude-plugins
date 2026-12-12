#!/usr/bin/env bun
/**
 * Check the skills and agents of the plugins: relative Markdown links and
 * `references:` entries exist on disk, SKILL.md and agent frontmatter parses, and so
 * does the one of a reference file that has one. Read-only.
 *
 * Usage (from the repo root):
 *   bun scripts/check/skills.ts                      all plugins
 *   bun scripts/check/skills.ts seo astro-expert     given plugins (folder names)
 *   bun scripts/check/skills.ts --details            also emphasis capitals per file
 *
 * Exit code: 0 clean, 1 at least one defect, 2 unknown plugin or option.
 * PLUGINS_DIR overrides the plugins folder (used by the tests).
 */
import { readArguments } from "./lib/arguments";
import { checkPlugin } from "./lib/check-plugin";
import { selectedPlugins } from "./lib/plugin-files";

const { values, options } = readArguments(["--details"]);
const reports = selectedPlugins(values).map(({ name, dir }) => ({ name, ...checkPlugin(dir) }));
const emphasis = reports.flatMap((r) => r.emphasis.map((e) => ({ path: `${r.name}/${e.file}`, count: e.count })));
const capitals = emphasis.reduce((sum, e) => sum + e.count, 0);

if (options.has("--details")) {
	console.log("Emphasis capitals per file:");
	for (const { path, count } of emphasis.sort((a, b) => b.count - a.count)) {
		console.log(`${String(count).padStart(5)}  ${path}`);
	}
}

const defects = reports.flatMap((r) => r.defects.map((d) => ({ ...d, path: `${r.name}/${d.file}${d.line ? `:${d.line}` : ""}` })));
for (const { kind, path, detail } of defects) console.log(`${kind.padEnd(11)} ${path} -> ${detail}`);
const files = reports.reduce((sum, r) => sum + r.files, 0);
console.log(`Defects: ${defects.length} (${reports.length} plugins, ${files} Markdown files, ${capitals} emphasis capitals)`);
process.exit(defects.length > 0 ? 1 : 0);
