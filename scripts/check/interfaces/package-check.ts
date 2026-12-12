/**
 * Types of the packages check.
 * @description SRP: types only.
 */

/** A piece of code in a Markdown file: one fenced block or one inline span. */
export interface CodeFragment {
	text: string;
	/** Line of its first character, from 1. */
	line: number;
}

/** One argument of a command, with its position in the fragment. */
export interface CodeToken {
	text: string;
	offset: number;
}

/** A package name with the version range written next to it, if any. */
export interface PackageSpec {
	name: string;
	range?: string;
}

/** An npm package named in a Markdown file. */
export interface PackageMention extends PackageSpec {
	line: number;
}

/** What the registry says about a package. */
export type PackageStatus =
	| { state: "found"; latest: string }
	| { state: "missing" }
	/** Scope without any public package: private, or a workspace name. */
	| { state: "private" }
	| { state: "unchecked"; reason: string };
