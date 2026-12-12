/**
 * Types of the snippets check.
 * @description SRP: types only.
 */
import type { CodeFragment } from "./package-check";

/** A fenced block of a Markdown file, with its language word. */
export interface CodeBlock extends CodeFragment {
	lang: string;
}

/** A code example of a page, ready to compile. */
export interface Snippet {
	/** Markdown file, relative to the plugin folder. */
	page: string;
	/** Line of the first code line in the page, from 1. */
	line: number;
	lang: "ts" | "tsx" | "js" | "jsx";
	code: string;
	/** File name given by a first line such as `// app/page.tsx`. */
	named?: string;
}

/** The examples of some pages: the ones to compile and the ones marked `// fragment`. */
export interface PluginSnippets {
	snippets: Snippet[];
	skipped: Snippet[];
}

/** Runs the install in a folder holding a package.json. Gives the error text, or undefined when it worked. */
export type Installer = (dir: string) => Promise<string | undefined>;

/** Options of one run. `skills` keeps the pages of those skills (all pages when empty); the version ranges still come from the whole plugin. */
export interface SnippetOptions {
	cache: string;
	registry: string;
	skills?: string[];
	/** Compiler command; the one installed in the cache when absent. */
	tsc?: string[];
	install?: Installer;
}

/** A name an example imports: its import statement and the package (undefined for a file of the project). */
export type Binding = [name: string, statement: string, source: string | undefined];

/** Import statements seen in the examples: name to statement, per page and for all of them. */
export interface KnownImports {
	byPage: Map<string, Map<string, string>>;
	all: Map<string, string>;
}

/** Version ranges the pages write, and the package names written with a version text that is not plain. */
export interface StatedRanges {
	ranges: Map<string, string[]>;
	/** Package name to the text that made it refused. */
	refused: Map<string, string>;
}

/** The command that runs the pinned compiler, or why it is not available. */
export type CompilerPath = { tsc: string[] } | { error: string };

/** One compiler message. */
export interface Diagnostic {
	file: string;
	line: number;
	code: number;
	message: string;
}

/** A compiler message on an example, placed in its Markdown page. */
export interface SnippetDefect {
	/** `plugin/page.md:line`. */
	place: string;
	code: number;
	message: string;
}

/** A package the check could not install, and why. */
export interface UncheckedPackage {
	name: string;
	reason: string;
}

/** Result of one plugin. */
export interface SnippetReport {
	/** Wrong examples. */
	defects: SnippetDefect[];
	/** Blocks that do not parse, with their first error: not judged. */
	unparsed: SnippetDefect[];
	/** Blocks compiled. */
	blocks: number;
	skipped: Snippet[];
	notChecked: UncheckedPackage[];
	/** Installed versions by package name. */
	versions: Record<string, string>;
}
