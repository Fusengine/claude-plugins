/**
 * Check the Markdown files of one plugin folder. Read-only.
 */
import { existsSync, readFileSync, realpathSync } from "node:fs";
import { dirname, join, relative } from "node:path";
import type { Defect, PluginReport } from "../interfaces/skill-check";
import { countEmphasis, parseFrontmatter, relativeLinks } from "./markdown";
import { markdownFiles } from "./plugin-files";

/** Files Claude Code loads by their frontmatter: skills and agents. */
const LOADED = /(?:^|\/)SKILL\.md$|^agents\/[^/]+\.md$/;
/** True when a path exists with this exact case (macOS opens any case, Linux does not). */
function existsExactly(root: string, path: string): boolean {
	if (!existsSync(path)) return false;
	return relative(realpathSync.native(root), realpathSync.native(path)) === relative(root, path);
}

/** Entries of `references:`, written as a comma-separated string or a YAML list. */
function referenceEntries(value: unknown): string[] {
	const items = Array.isArray(value) ? value.map(String) : String(value ?? "").split(",");
	return items.map((item) => item.trim()).filter(Boolean);
}

/** Frontmatter problems of one file: unreadable block, or empty name / description. */
function frontmatterDefects(data: Record<string, unknown> | undefined, error?: string): string[] {
	if (!data) return [error ?? "unreadable frontmatter"];
	return ["name", "description"].filter((key) => !data[key]).map((key) => `missing ${key}`);
}

/**
 * Check every Markdown file of a plugin.
 *
 * @param pluginDir - Plugin folder
 */
export function checkPlugin(pluginDir: string): PluginReport {
	const report: PluginReport = { defects: [], emphasis: [], files: 0 };
	for (const file of markdownFiles(pluginDir)) {
		const text = readFileSync(join(pluginDir, file), "utf8");
		const missing = (target: string) => !existsExactly(pluginDir, join(pluginDir, dirname(file), target));
		const add = (kind: Defect["kind"], details: string[]) =>
			report.defects.push(...details.map((detail) => ({ file, kind, detail })));

		const { data, error } = parseFrontmatter(text);
		if (LOADED.test(file)) add("frontmatter", frontmatterDefects(data, error));
		add("reference", referenceEntries(data?.references).filter(missing));
		add("link", relativeLinks(text).filter(missing));

		const count = countEmphasis(text);
		if (count) report.emphasis.push({ file, count });
		report.files++;
	}
	return report;
}
