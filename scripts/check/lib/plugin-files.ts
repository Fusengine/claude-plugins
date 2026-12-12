/**
 * Plugins and Markdown files the check scripts work on.
 */
import { existsSync, readdirSync } from "node:fs";
import { join } from "node:path";
import { stop } from "./arguments";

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
 * Folders of the plugins asked, all of them when none is. Exits with code 2 on an
 * unknown name. PLUGINS_DIR overrides the folder (used by the tests).
 *
 * @param asked - Plugin folder names
 */
export function selectedPlugins(asked: string[]): { name: string; dir: string }[] {
	const pluginsDir = process.env.PLUGINS_DIR || join(import.meta.dir, "../../../plugins");
	const known = listPlugins(pluginsDir);
	const unknown = asked.filter((name) => !known.includes(name));
	if (unknown.length > 0) stop(`Unknown plugin: ${unknown.join(", ")}\nKnown: ${known.join(", ")}`);
	return (asked.length > 0 ? asked : known).map((name) => ({ name, dir: join(pluginsDir, name) }));
}
