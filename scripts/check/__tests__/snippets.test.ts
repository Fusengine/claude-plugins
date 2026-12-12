/**
 * Tests for scripts/check/snippets.ts without network: block extraction, project
 * layout, compiler message filtering, and a real compile against a fake package
 * (an invented method fails, a valid page passes). Needs `bunx tsc` in the Bun cache.
 */
import { afterAll, beforeAll, describe, expect, test } from "bun:test";
import { mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { dirname, join } from "node:path";
import type { Snippet } from "../interfaces/snippet-check";
import { checkSnippets } from "../lib/check-snippets";
import { COMPILER_VERSION } from "../lib/snippet-compiler";
import { isDefect, parseDiagnostics } from "../lib/snippet-diagnostics";
import { snippetsOf } from "../lib/snippet-blocks";
import { writeProject } from "../lib/snippet-project";

const CLI = join(import.meta.dir, "../snippets.ts");
const root = mkdtempSync(join(tmpdir(), "check-snippets-"));
const fence = "```";
const server = Bun.serve({
	port: 0,
	fetch: ({ url }) =>
		new URL(url).pathname === "/fakelib/latest" ? Response.json({ version: "1.0.0" }) : Response.json("Not Found", { status: 404 }),
});
const registry = `http://localhost:${server.port}`;

afterAll(() => {
	server.stop(true);
	rmSync(root, { recursive: true, force: true });
});

function put(path: string, text: string): void {
	mkdirSync(dirname(join(root, path)), { recursive: true });
	writeFileSync(join(root, path), text);
}

/** A page of fenced blocks: `[language, code]`. */
const lineOf = (md: string, text: string) => md.split("\n").indexOf(text) + 1;
const page = (...blocks: [string, string][]) => blocks.map(([lang, code]) => `${fence}${lang}\n${code}\n${fence}\n`).join("\ntext\n\n");

describe("snippetsOf", () => {
	test("keeps ts, tsx, js and jsx blocks with the page line of their first code line", () => {
		const md = `# T\n\n${page(["ts", "a()"], ["sh", "npm i x"], ["tsx", "<A />"], ["json", "{}"], ["js", "b()"], ["jsx", "<B />"])}`;
		const { snippets } = snippetsOf("p.md", md);
		expect(snippets.map((s) => [s.lang, s.line, s.code])).toEqual([
			["ts", lineOf(md, "a()"), "a()"],
			["tsx", lineOf(md, "<A />"), "<A />"],
			["js", lineOf(md, "b()"), "b()"],
			["jsx", lineOf(md, "<B />"), "<B />"],
		]);
	});
	test("a first line `// path.ts` names the file; `// fragment` skips the block", () => {
		const md = page(["ts", "// app/(auth)/page.tsx\nexport {}"], ["ts", "// fragment: not runnable\nx.y"], ["ts", "// just a comment\nz()"]);
		const { snippets, skipped } = snippetsOf("p.md", md);
		expect(snippets.map((s) => s.named)).toEqual(["app/(auth)/page.tsx", undefined]);
		expect(skipped.map((s) => s.line)).toEqual([lineOf(md, "// fragment: not runnable")]);
	});
	test("an empty block is ignored", () => {
		expect(snippetsOf("p.md", page(["ts", ""])).snippets).toEqual([]);
	});
});

const snippet = (over: Partial<Snippet>): Snippet => ({ page: "s/a.md", line: 3, lang: "ts", code: "x", ...over });

describe("writeProject", () => {
	test("one folder per page, named files kept, alias imports made relative, each block a module", () => {
		const dir = join(root, "project");
		const files = writeProject(dir, [
			snippet({ named: "src/form.tsx", code: 'import { a } from "@/lib/a";\nexport const f = a;' }),
			snippet({ line: 20, code: 'import { f } from "./src/form";\nvoid f;' }),
			snippet({ page: "s/b.md", line: 5, code: 'declare module "pkg" { const x: number }' }),
		]);
		const names = [...files.keys()].map((file) => file.slice(dir.length + 1)).sort();
		expect(names).toEqual(["s_a.md/block-L20.ts", "s_a.md/src/form.tsx", "s_b.md/block-L5.ts"]);
		const form = readFileSync(join(dir, "s_a.md/src/form.tsx"), "utf8");
		expect(form).toContain('from "../lib/a"');
		expect(form.endsWith("export {};\n")).toBe(true);
		expect(readFileSync(join(dir, "s_b.md/block-L5.ts"), "utf8")).toContain('declare module "pkg__local"');
	});
	test("a file name given twice in a page keeps both blocks", () => {
		const dir = join(root, "twice");
		const files = writeProject(dir, [snippet({ named: "x.ts" }), snippet({ named: "x.ts", line: 9 })]);
		expect(files.size).toBe(2);
	});
});

describe("diagnostics", () => {
	const out = [
		"p/a.ts(2,5): error TS2339: Property 'invented' does not exist on type 'Fake'.",
		"  Type 'Fake' has no such member.",
		"p/a.ts(3,1): error TS2304: Cannot find name 'excerptVariable'.",
		"p/a.ts(4,1): error TS2307: Cannot find module './neighbour' or its corresponding type declarations.",
		"p/a.ts(5,1): error TS2307: Cannot find module 'missing-pkg' or its corresponding type declarations.",
		"p/a.ts(6,1): error TS2307: Cannot find module 'fakelib/sub' or its corresponding type declarations.",
	].join("\n");
	test("reads file, line, code and the continuation of the message", () => {
		const [first] = parseDiagnostics(out);
		expect(first).toEqual({ file: "p/a.ts", line: 2, code: 2339, message: "Property 'invented' does not exist on type 'Fake'. Type 'Fake' has no such member." });
		expect(parseDiagnostics(out)).toHaveLength(5);
	});
	test("keeps what proves a wrong example, drops undeclared names and unresolved local imports", () => {
		const kept = parseDiagnostics(out).filter((d) => isDefect(d, new Set(["fakelib"])));
		expect(kept.map((d) => d.line)).toEqual([2, 6]);
	});
});

describe("checkSnippets (real compiler, fake package)", () => {
	const plugin = join(root, "plugins/demo");
	const cache = join(root, "cache");
	/** Installer standing in for `bun install`: a package with one real function. */
	const install = async (dir: string) => {
		mkdirSync(join(dir, "node_modules/fakelib"), { recursive: true });
		writeFileSync(join(dir, "node_modules/fakelib/package.json"), '{"name":"fakelib","version":"1.0.0","types":"index.d.ts"}');
		writeFileSync(join(dir, "node_modules/fakelib/index.d.ts"), "export declare function real(n: number): string;\n");
		return undefined;
	};
	const run = (skill: string) => checkSnippets("demo", plugin, { cache, registry, tsc: ["bunx", "tsc"], install, skills: [skill] });
	beforeAll(() => {
		put("plugins/demo/.claude-plugin/plugin.json", "{}");
		put("plugins/demo/skills/good/SKILL.md", page(["ts", 'import { real } from "fakelib";\nconst s: string = real(1);\nundeclaredName.use(s);']));
		put(
			"plugins/demo/skills/bad/SKILL.md",
			`${page(["ts", 'import { real } from "fakelib";\nreal(1).invented();\nreal();']) }\n${page(["ts", "// fragment: not runnable\nreal().nope()"])}`,
		);
	});

	test("valid page: no defect, the undeclared name is not one", async () => {
		const report = await run("good");
		expect(report.defects).toEqual([]);
		expect(report.blocks).toBe(1);
		expect(report.notChecked).toEqual([]);
	}, 60_000);
	test("invented method and wrong argument count are placed on their Markdown line", async () => {
		const report = await run("bad");
		expect(report.defects.map((d) => [d.place, d.code])).toEqual([
			["demo/skills/bad/SKILL.md:3", 2339],
			["demo/skills/bad/SKILL.md:4", 2554],
		]);
		expect(report.skipped).toHaveLength(1);
	}, 60_000);
	test("a name the excerpt does not import is typed with the import seen in the same skill", async () => {
		put("plugins/demo/skills/good/references/b.md", page(["ts", "real(1).invented();"]));
		const report = await run("good");
		expect(report.defects.map((d) => [d.place, d.code])).toEqual([["demo/skills/good/references/b.md:2", 2339]]);
	}, 60_000);
	test("a package the registry does not know is not checked, never clean", async () => {
		put("plugins/demo/skills/ghost/SKILL.md", page(["ts", 'import { x } from "ghost-pkg";\nx.y();']));
		const report = await run("ghost");
		expect(report.defects).toEqual([]);
		expect(report.notChecked.map((p) => p.name)).toEqual(["ghost-pkg"]);
	}, 60_000);
});

describe("CLI", () => {
	const cli = (args: string[], env: Record<string, string> = {}) => {
		const run = Bun.spawnSync(["bun", CLI, ...args], { env: { ...process.env, PLUGINS_DIR: join(root, "plugins"), SNIPPETS_CACHE: join(root, "cli-cache"), ...env } });
		return { code: run.exitCode, out: run.stdout.toString() + run.stderr.toString() };
	};
	test("unknown plugin or option: exit 2", () => {
		expect(cli(["nope"]).code).toBe(2);
		expect(cli(["demo", "--bogus"]).code).toBe(2);
	});
	/** A cache already holding the base packages and the pinned compiler (a stand-in running `bunx tsc`): no install runs. */
	const seedCache = () => {
		put("cli-cache/demo/.specs.json", '{"@types/node":"latest"}');
		put("cli-cache/demo/node_modules/.keep", "");
		put("cli-cache/.compiler/.specs.json", `{"typescript":"${COMPILER_VERSION}"}`);
		put(
			"cli-cache/.compiler/node_modules/typescript/bin/tsc",
			'const r = Bun.spawnSync(["bunx", "tsc", ...process.argv.slice(2)], { cwd: "/", stdout: "inherit", stderr: "inherit" });\nprocess.exit(r.exitCode);\n',
		);
	};
	test("unreachable registry: the package is not checked, exit 2", () => {
		seedCache();
		const { code, out } = cli(["demo:ghost"], { NPM_REGISTRY: "http://localhost:1" });
		expect(code).toBe(2);
		expect(out).toContain("not checked");
		expect(out).toContain("ghost-pkg");
	}, 60_000);
	test("a plugin without any example is clean, exit 0", () => {
		put("plugins/empty/.claude-plugin/plugin.json", "{}");
		put("plugins/empty/README.md", "no code\n");
		expect(cli(["empty"]).code).toBe(0);
	});
});
