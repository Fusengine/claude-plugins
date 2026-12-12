/**
 * Tests for what must never look clean in scripts/check/snippets.ts: a block that does
 * not parse, a compiler that fails, an unknown skill; and for what is not a defect.
 * No network; needs `bunx tsc` in the Bun cache.
 */
import { afterAll, describe, expect, test } from "bun:test";
import { mkdirSync, mkdtempSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { dirname, join } from "node:path";
import type { Snippet } from "../interfaces/snippet-check";
import { checkSnippets } from "../lib/check-snippets";
import { codeBlocks } from "../lib/markdown";
import { snippetsOf } from "../lib/snippet-blocks";
import { knownImports } from "../lib/snippet-imports";
import { ensureInstalled } from "../lib/snippet-install";
import { writeProject } from "../lib/snippet-project";

const CLI = join(import.meta.dir, "../snippets.ts");
const root = mkdtempSync(join(tmpdir(), "check-judging-"));
const plugin = join(root, "plugins/demo");
afterAll(() => rmSync(root, { recursive: true, force: true }));

function put(path: string, text: string): void {
	mkdirSync(dirname(join(root, path)), { recursive: true });
	writeFileSync(join(root, path), text);
}
/** A page of ts blocks. */
const page = (...blocks: string[]) => blocks.map((code) => `\`\`\`ts\n${code}\n\`\`\`\n`).join("\n");
/** Stands in for `bun install`: a package with one real function. */
const install = async (dir: string) => {
	mkdirSync(join(dir, "node_modules/fakelib"), { recursive: true });
	writeFileSync(join(dir, "node_modules/fakelib/package.json"), '{"name":"fakelib","version":"1.0.0","types":"index.d.ts"}');
	writeFileSync(join(dir, "node_modules/fakelib/index.d.ts"), "export declare function real(n: number): string;\n");
	return undefined;
};
/** Check one skill made of these blocks; `fakelib` counts as installed, so no registry is asked. */
const run = (skill: string, blocks: string[], tsc = ["bunx", "tsc"]) => {
	put(`plugins/demo/skills/${skill}/SKILL.md`, page(...blocks));
	put("cache/demo/.specs.json", '{"fakelib":"latest"}');
	return checkSnippets("demo", plugin, { cache: join(root, "cache"), registry: "http://localhost:1", tsc, install, skills: [skill] });
};

describe("checkSnippets", () => {
	test("a block that does not parse is listed and does not hide the defects of the others", async () => {
		const report = await run("syntax", ["const s: string = 1;", "const = { ... };"]);
		expect(report.defects.map((d) => [d.place, d.code])).toEqual([["demo/skills/syntax/SKILL.md:2", 2322]]);
		expect(report.unparsed.map((d) => d.place)).toEqual(["demo/skills/syntax/SKILL.md:6"]);
		expect(report.blocks).toBe(1);
	}, 60_000);
	test("a wrong import is reported where it is written, not where it is borrowed", async () => {
		const report = await run("borrow", ['import { nope } from "fakelib";', "nope();"]);
		expect(report.defects.map((d) => d.place)).toEqual(["demo/skills/borrow/SKILL.md:2"]);
	}, 60_000);
	test('`.from("users")` is a method call, not a package', async () => {
		expect((await run("table", ['db.select().from("users");'])).notChecked).toEqual([]);
	}, 60_000);
	test("a compiler that fails leaves the examples not judged", async () => {
		const report = await run("broken", ["const a = 1;"], ["sh", "-c", "echo 'error TS5023: Unknown option'; exit 1"]);
		expect(report.notChecked).toEqual([{ name: "typescript", reason: "compiler failed: error TS5023: Unknown option" }]);
	}, 60_000);
});

test("knownImports: a name imported from several sources is not borrowed", () => {
	const block = (name: string, code: string): Snippet => ({ page: name, line: 1, lang: "ts", code });
	const known = knownImports([
		block("a.md", 'import { auth, real } from "fakelib";'),
		block("b.md", 'import { auth } from "@/lib/auth";\nimport type { real } from "fakelib/types";'),
	]);
	expect([...known.all.keys()]).toEqual(["real"]);
	expect(known.byPage.get("a.md")?.get("auth")).toBe('import { auth } from "fakelib";');
});

test("codeBlocks: a fence inside a JSDoc comment does not close the block", () => {
	const code = "/**\n * ```ts\n * real(1)\n * ```\n */\nreal(1);";
	expect(codeBlocks(`- \`\`\`ts\n${code}\n  \`\`\`\ntext\n`)).toEqual([{ text: code, line: 2, lang: "ts" }]);
});

describe("file names", () => {
	test("a name leaving the page folder is not used, `./` is dropped", () => {
		const { snippets } = snippetsOf("p.md", page("// ../../x.ts\na()", "// a/../../x.ts\na()", "// ./src/x.ts\na()"));
		expect(snippets.map((s) => s.named)).toEqual([undefined, undefined, "src/x.ts"]);
	});
	test("names that differ only in case are two files", () => {
		const dir = join(root, "case");
		const { snippets } = snippetsOf("p.md", page("// x.ts\na()", "// X.ts\nb()"));
		expect([...writeProject(dir, snippets).keys()].map((file) => file.slice(dir.length + 1))).toEqual(["p.md/x.ts", "p.md/X__L7.ts"]);
	});
});

test("ensureInstalled: the same packages in another order are not installed again", async () => {
	const dir = join(root, "order");
	let runs = 0;
	const count = async () => {
		mkdirSync(join(dir, "node_modules"), { recursive: true });
		runs += 1;
		return undefined;
	};
	await ensureInstalled(dir, { a: "1", b: "2" }, count);
	await ensureInstalled(dir, { b: "2", a: "1" }, count);
	expect(runs).toBe(1);
	await ensureInstalled(dir, { a: "1", b: "3" }, count);
	expect(runs).toBe(2);
});

test("CLI: an unknown skill is an error, exit 2", () => {
	put("plugins/demo/.claude-plugin/plugin.json", "{}");
	const { exitCode, stderr } = Bun.spawnSync(["bun", CLI, "demo:nope"], { env: { ...process.env, PLUGINS_DIR: join(root, "plugins") } });
	expect(exitCode).toBe(2);
	expect(stderr.toString()).toContain("Unknown skill of demo: nope");
});
