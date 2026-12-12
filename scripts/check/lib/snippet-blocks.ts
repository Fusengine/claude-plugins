/**
 * Code examples of a Markdown page: the blocks to compile and the ones marked `// fragment`.
 */
import { posix } from "node:path";
import type { PluginSnippets, Snippet } from "../interfaces/snippet-check";
import { codeBlocks } from "./markdown";

const LANGUAGES: Record<string, Snippet["lang"]> = { ts: "ts", typescript: "ts", tsx: "tsx", js: "js", javascript: "js", jsx: "jsx" };
/** First line `// app/page.tsx`: the file the block is. */
const FILE_NAME = /^\/\/ ((?:[\w@.[\]()$-]+\/)*[\w.[\]()$-]+\.(?:[cm]?[tj]s|[tj]sx))\s*$/;
/** First line `// fragment` or `// fragment: why`: the block cannot compile on purpose. */
const FRAGMENT = /^\/\/ fragment\b/;

/** File named by a first line; undefined when there is none or it leaves the page folder (`../x.ts`). */
function fileNamed(first: string): string | undefined {
	const name = posix.normalize(FILE_NAME.exec(first)?.[1] ?? "");
	return name === "." || name.startsWith("../") ? undefined : name;
}

/**
 * Extract the ts, tsx, js and jsx blocks of a page.
 *
 * @param page - Markdown file, relative to the plugin folder
 * @param markdown - Its source
 */
export function snippetsOf(page: string, markdown: string): PluginSnippets {
	const result: PluginSnippets = { snippets: [], skipped: [] };
	for (const { lang, text, line } of codeBlocks(markdown)) {
		const language = LANGUAGES[lang];
		if (!language || !text.trim()) continue;
		const first = text.split("\n", 1)[0]?.trim() ?? "";
		const named = fileNamed(first);
		const snippet: Snippet = { page, line, lang: language, code: text, ...(named ? { named } : {}) };
		(FRAGMENT.test(first) ? result.skipped : result.snippets).push(snippet);
	}
	return result;
}
