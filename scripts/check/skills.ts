#!/usr/bin/env bun
/**
 * Check the skills and agents of the plugins: relative Markdown links and
 * `references:` entries exist on disk, SKILL.md and agent frontmatter parses.
 * Also counts emphasis capitals per file, as information. Read-only.
 *
 * Usage (from the repo root):
 *   bun scripts/check/skills.ts                      all plugins
 *   bun scripts/check/skills.ts seo astro-expert     given plugins (folder names)
 *
 * Exit code: 0 clean, 1 at least one defect, 2 unknown plugin.
 * PLUGINS_DIR overrides the plugins folder (used by the tests).
 */
import { checkPlugin } from "./lib/check-plugin";
import { selectedPlugins } from "./lib/plugin-files";

const reports = selectedPlugins().map(({ name, dir }) => ({ name, ...checkPlugin(dir) }));
const emphasis = reports.flatMap((r) => r.emphasis.map((e) => ({ path: `${r.name}/${e.file}`, count: e.count })));
const total = emphasis.reduce((sum, e) => sum + e.count, 0);

console.log(`Emphasis capitals (information): ${total} in ${emphasis.length} files`);
for (const { path, count } of emphasis.sort((a, b) => b.count - a.count)) {
	console.log(`${String(count).padStart(5)}  ${path}`);
}

const defects = reports.flatMap((r) => r.defects.map((d) => `${d.kind.padEnd(11)} ${r.name}/${d.file} -> ${d.detail}`));
const files = reports.reduce((sum, r) => sum + r.files, 0);
console.log(`\nDefects: ${defects.length} (${reports.length} plugins, ${files} Markdown files)`);
for (const line of defects) console.log(line);
process.exit(defects.length > 0 ? 1 : 0);
