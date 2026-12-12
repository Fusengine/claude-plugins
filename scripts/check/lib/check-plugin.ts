/**
 * Check the Markdown files of one plugin folder. Read-only.
 */
import { existsSync, readFileSync, realpathSync } from "node:fs";
import { dirname, join, relative } from "node:path";
import type { Defect, Frontmatter, PluginReport } from "../interfaces/skill-check";
import { countEmphasis, opensFrontmatter, parseFrontmatter, relativeLinks } from "./markdown";
import { markdownFiles } from "./plugin-files";

/** Files Claude Code loads by their frontmatter: skills and agents. */
const LOADED = /(?:^|\/)SKILL\.md$|^agents\/[^/]+\.md$/;
/** Reference files: a frontmatter is optional, but readable. */
const REFERENCE = /(?:^|\/)references\//;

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

/**
 * Frontmatter problems of one file: unreadable block where one is needed or opened,
 * empty name or description on a skill or an agent.
 */
function frontmatterDefects(file: string, text: string, { data, error, line = 1 }: Frontmatter): Defect[] {
	const loaded = LOADED.test(file);
	const defect = (detail: string): Defect => ({ file, kind: "frontmatter", line, detail });
	if (error) return loaded || (REFERENCE.test(file) && opensFrontmatter(text)) ? [defect(error)] : [];
	return loaded ? ["name", "description"].filter((key) => !data?.[key]).map((key) => defect(`missing ${key}`)) : [];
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

		const frontmatter = parseFrontmatter(text);
		report.defects.push(...frontmatterDefects(file, text, frontmatter));
		add("reference", referenceEntries(frontmatter.data?.references).filter(missing));
		add("link", relativeLinks(text).filter(missing));

		const count = countEmphasis(text);
		if (count) report.emphasis.push({ file, count });
		report.files++;
	}
	return report;
}
