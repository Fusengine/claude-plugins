/**
 * The decisions tool ships inside the ai-pilot plugin: self-contained, usable in a project that has no scripts/,
 * converting an old docs/decisions.md on the first write (dry run unless --apply, old file never deleted).
 */
import { afterEach, beforeEach, expect, test } from "bun:test";
import { existsSync, mkdirSync, mkdtempSync, readdirSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { dirname, join, resolve } from "node:path";

const REPO = resolve(import.meta.dir, "..", "..", "..");
const TOOL = join(REPO, "plugins", "ai-pilot", "scripts", "decisions");
const LINE = "- **2026-11-09** — Haiku agents move to Sonnet with `effort: low` (owner: « on passe »).";
let project = "";

beforeEach(() => {
	project = mkdtempSync(join(tmpdir(), "decisions-plugin-"));
	mkdirSync(join(project, "docs"));
});
afterEach(() => rmSync(project, { recursive: true, force: true }));

const run = (args: string[]) => {
	const done = Bun.spawnSync(["bun", join(TOOL, "decisions.ts"), ...args, "--root", project], { cwd: project });
	return { code: done.exitCode, out: `${done.stdout}${done.stderr}` };
};
const add = ["add", "--id", "no-hooks", "--rule", "No hooks.", "--text", "Ships without hooks.", "--date", "2026-12-12"];
const tsFiles = (dir: string): string[] => readdirSync(dir, { withFileTypes: true }).flatMap((e) => (e.isDirectory() ? tsFiles(join(dir, e.name)) : e.name.endsWith(".ts") ? [join(dir, e.name)] : []));

test("the tool imports nothing from outside its own folder", () => {
	for (const file of tsFiles(TOOL)) {
		for (const m of readFileSync(file, "utf8").matchAll(/from "(\.[^"]*)"/g)) {
			const target = resolve(dirname(file), m[1] ?? "");
			expect(target.startsWith(TOOL)).toBe(true);
		}
	}
});

test("in a project without scripts/, add writes the first decision", () => {
	const done = run(add);
	expect(done.code).toBe(0);
	expect(existsSync(join(project, "scripts"))).toBe(false);
	expect(readFileSync(join(project, "docs", "decisions", "index.json"), "utf8")).toContain('"id":"no-hooks"');
	expect(readFileSync(join(project, "docs", "decisions", "2026-12-12-no-hooks.txt"), "utf8")).toBe("- **2026-12-12** — Ships without hooks.\n");
});

test("an old docs/decisions.md: add is a dry run, writes nothing and says how to convert", () => {
	writeFileSync(join(project, "docs", "decisions.md"), `# Decisions\n\n${LINE}\n`);
	const done = run(add);
	expect(done.code).toBe(0);
	expect(done.out).toMatch(/dry run/i);
	expect(existsSync(join(project, "docs", "decisions"))).toBe(false);
});

test("an old docs/decisions.md: add --apply converts it, adds the decision, keeps the old file byte for byte", () => {
	const old = `# Decisions\n\n${LINE}\n`;
	writeFileSync(join(project, "docs", "decisions.md"), old);
	const done = run([...add, "--apply"]);
	expect(done.code).toBe(0);
	const index = readFileSync(join(project, "docs", "decisions", "index.json"), "utf8");
	expect(index).toContain('"id":"no-hooks"');
	expect(index).toContain('"id":"haiku-agents-move-sonnet-effort"');
	expect(readFileSync(join(project, "docs", "decisions.md"), "utf8")).toBe(old);
});

test("an invalid id is refused with exit 2", () => {
	const done = run(["add", "--id", "Bad Id", "--rule", "r", "--text", "t"]);
	expect(done.code).toBe(2);
});

test("an old docs/decisions.md: a refused add --apply writes nothing, not even the conversion", () => {
	const old = `# Decisions\n\n${LINE}\n`;
	writeFileSync(join(project, "docs", "decisions.md"), old);
	const done = run(["add", "--id", "Bad Id", "--rule", "r", "--text", "t", "--apply"]);
	expect(done.code).toBe(2);
	expect(existsSync(join(project, "docs", "decisions"))).toBe(false);
	expect(readFileSync(join(project, "docs", "decisions.md"), "utf8")).toBe(old);
});

test("an old docs/decisions.md: add --apply may link to a decision the conversion creates", () => {
	writeFileSync(join(project, "docs", "decisions.md"), `# Decisions\n\n${LINE}\n`);
	const done = run([...add, "--because", "haiku-agents-move-sonnet-effort", "--apply"]);
	expect(done.code).toBe(0);
	expect(readFileSync(join(project, "docs", "decisions", "index.json"), "utf8")).toContain('"to":"haiku-agents-move-sonnet-effort"');
});
