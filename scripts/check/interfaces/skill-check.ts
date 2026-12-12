/**
 * Types of the skills check.
 * @description SRP: types only.
 */

/** A problem that fails the check. */
export interface Defect {
	/** Markdown file, relative to the plugin folder. */
	file: string;
	kind: "link" | "reference" | "frontmatter";
	/** Given for a frontmatter defect. */
	line?: number;
	/** Broken target, or what is wrong with the frontmatter. */
	detail: string;
}

/** Result of one plugin: defects, and emphasis capitals per file (only files holding some). */
export interface PluginReport {
	defects: Defect[];
	emphasis: { file: string; count: number }[];
	/** Number of Markdown files read. */
	files: number;
}

/** Parsed frontmatter mapping, or the reason it could not be read. */
export interface Frontmatter {
	data?: Record<string, unknown>;
	error?: string;
	/** File line of the error. */
	line?: number;
}
