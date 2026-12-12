/**
 * Plugins and Markdown files the check scripts work on.
 */
import { existsSync, readdirSync } from "node:fs";
import { join } from "node:path";

const MARKDOWN = new Bun.Glob("**/*.md");
/** Dependencies and retired copies (gitignored): never shipped. */
const SKIPPED = /(?:^|\/)(?:node_modules|_archive)\//;

/**
 * Names of the plugins under a folder: sub-folders holding a plugin manifest.
 *
 * @param pluginsDir - Folder holding the plugins
 */
export function listPlugins(pluginsDir: string): string[] {
	return readdirSync(pluginsDir)
		.filter((name) => existsSync(join(pluginsDir, name, ".claude-plugin/plugin.json")))
		.sort();
}

/**
 * Markdown files of a plugin, sorted (hidden folders, node_modules and _archive left out).
 *
 * @param pluginDir - Plugin folder
 * @returns Paths relative to the plugin folder
 */
export function markdownFiles(pluginDir: string): string[] {
	return [...MARKDOWN.scanSync(pluginDir)].filter((path) => !SKIPPED.test(path)).sort();
}

/**
 * Plugins asked on the command line, all of them without argument. Exits with
 * code 2 on an unknown name. PLUGINS_DIR overrides the folder (used by the tests).
 */
export function selectedPlugins(): { name: string; dir: string }[] {
	const pluginsDir = process.env.PLUGINS_DIR || join(import.meta.dir, "../../../plugins");
	const known = listPlugins(pluginsDir);
	const asked = process.argv.slice(2);
	const unknown = asked.filter((name) => !known.includes(name));
	if (unknown.length > 0) {
		console.error(`Unknown plugin: ${unknown.join(", ")}\nKnown: ${known.join(", ")}`);
		process.exit(2);
	}
	return (asked.length > 0 ? asked : known).map((name) => ({ name, dir: join(pluginsDir, name) }));
}
