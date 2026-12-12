/**
 * Tests for scripts/check/skills.ts: link, `references:` and frontmatter defects
 * fail the run; emphasis capitals are only counted.
 */
import { afterEach, beforeEach, describe, expect, test } from "bun:test";
import { mkdirSync, mkdtempSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { dirname, join } from "node:path";
import { checkPlugin } from "../lib/check-plugin";
import { countEmphasis, parseFrontmatter, relativeLinks } from "../lib/markdown";
import { listPlugins } from "../lib/plugin-files";

const CLI = join(import.meta.dir, "../skills.ts");
const HEAD = "---\nname: demo\ndescription: A demo\n---\n";
let root: string;

beforeEach(() => {
	root = mkdtempSync(join(tmpdir(), "check-skills-"));
	put("demo/.claude-plugin/plugin.json", "{}");
});
afterEach(() => rmSync(root, { recursive: true, force: true }));

function put(path: string, text: string): void {
	const file = join(root, path);
	mkdirSync(dirname(file), { recursive: true });
	writeFileSync(file, text);
}

const defects = () => checkPlugin(join(root, "demo")).defects;

/** Run the CLI on the fixture root. */
function cli(...args: string[]) {
	const run = Bun.spawnSync(["bun", CLI, ...args], { env: { ...process.env, PLUGINS_DIR: root } });
	return { code: run.exitCode, out: run.stdout.toString() + run.stderr.toString() };
}

describe("relativeLinks", () => {
	test("keeps relative targets, drops fragment and title", () => {
		const md = '[a](x.md) [b](../y.md#part) ![c](i.png "t") [d](<sp ace.md>) [e](p%20q.md)';
		expect(relativeLinks(md)).toEqual(["x.md", "../y.md", "i.png", "sp ace.md", "p q.md"]);
	});
	test("reads reference-style definitions, not footnotes or bracketed prose", () => {
		expect(relativeLinks('[1]: ref.md\n[2]: t.md "T"\n[^n]: note\n[decided]: the source keeps it')).toEqual(["ref.md", "t.md"]);
	});
	test("ignores URLs, anchors and site-absolute links", () => {
		expect(relativeLinks("[a](https://x.y) [b](#z) [c](/docs/z) [d](mailto:a@b.c)")).toEqual([]);
	});
	test("ignores fenced and inline code, keeps code used as link text", () => {
		const md = "```md\n[a](no.md)\n```\n`[b](no.md)` [`c`](yes.md)\n~~~\n```\n[d](no.md)\n~~~";
		expect(relativeLinks(md)).toEqual(["yes.md"]);
	});
	test("ignores HTML comments, not a comment marker shown as code", () => {
		expect(relativeLinks("<!--\n[a](no.md)\n-->\n`<!--` [b](yes.md) -->")).toEqual(["yes.md"]);
	});
});

describe("parseFrontmatter", () => {
	test("returns the mapping", () => {
		expect(parseFrontmatter(HEAD).data).toEqual({ name: "demo", description: "A demo" });
	});
	test("reports missing, unclosed and invalid blocks", () => {
		expect(parseFrontmatter("# Title").error).toContain("missing");
		expect(parseFrontmatter("---\nname: x\n").error).toContain("missing");
		expect(parseFrontmatter("---\nname: [x\n---\n").error).toContain("invalid YAML");
		expect(parseFrontmatter("---\njust text\n---\n").error).toContain("not a mapping");
	});
	test("gives the line of the entry that does not parse", () => {
		expect(parseFrontmatter('---\nname: x\nwhen: "a", b\nkeywords: c\n---\n').line).toBe(3);
		expect(parseFrontmatter("---\nname: x\nlist:\n  - ok\n  - [x\n---\n").line).toBe(3);
	});
});

test("countEmphasis counts whole capital words outside code", () => {
	expect(countEmphasis("NEVER do it, you MUST. `NEVER` never NEVERMORE\n```\nMUST\n```")).toBe(2);
});

describe("checkPlugin", () => {
	test("clean plugin has no defect", () => {
		put("demo/skills/s/SKILL.md", "---\nname: s\ndescription: d\nreferences: references/a.md, references/b.md\n---\n[a](references/a.md)");
		put("demo/skills/s/references/a.md", "[up](../SKILL.md)");
		put("demo/skills/s/references/b.md", "NEVER");
		put("demo/agents/x.md", HEAD);
		expect(defects()).toEqual([]);
	});
	test("reports a broken link with its file", () => {
		put("demo/skills/s/SKILL.md", HEAD);
		put("demo/skills/s/references/a.md", "[gone](gone.md)");
		expect(defects()).toEqual([{ file: "skills/s/references/a.md", kind: "link", detail: "gone.md" }]);
	});
	test("reports a wrong-case target, which only macOS would open", () => {
		put("demo/docs/Real.md", "x");
		put("demo/README.md", "[a](docs/real.md) [b](docs/Real.md) [c](docs/)");
		expect(defects().map((d) => d.detail)).toEqual(["docs/real.md"]);
	});
	test("reports missing references entries, comma and list forms", () => {
		put("demo/skills/s/SKILL.md", "---\nname: s\ndescription: d\nreferences: a.md, b.md\n---\n");
		put("demo/skills/t/SKILL.md", "---\nname: t\ndescription: d\nreferences:\n  - c.md\n---\n");
		expect(defects().map((d) => `${d.kind}:${d.detail}`).sort()).toEqual([
			"reference:a.md", "reference:b.md", "reference:c.md",
		]);
	});
	test("requires name and description on skills and agents only", () => {
		put("demo/skills/s/SKILL.md", "---\nname: s\n---\n");
		put("demo/agents/x.md", "no frontmatter");
		put("demo/README.md", "no frontmatter");
		expect(defects().map((d) => `${d.file} ${d.kind}`).sort()).toEqual([
			"agents/x.md frontmatter", "skills/s/SKILL.md frontmatter",
		]);
	});
	test("reports an unreadable reference frontmatter with its line, accepts none", () => {
		put("demo/skills/s/references/bad.md", '---\nname: x\nwhen-to-use: "a", "b"\n---\n# T');
		put("demo/skills/s/references/templates/open.md", "---\nname: x\n\n# T");
		put("demo/skills/s/references/none.md", "# T\n\n---\n");
		put("demo/skills/s/references/rule.md", "---\n\nText after a separator\n\n---\n");
		put("demo/skills/s/references/good.md", "---\nkeywords: a\n---\n# T");
		expect(defects().map((d) => `${d.file}:${d.line} ${d.kind}`)).toEqual([
			"skills/s/references/bad.md:3 frontmatter",
			"skills/s/references/templates/open.md:1 frontmatter",
		]);
	});
	test("skips node_modules and _archive", () => {
		put("demo/node_modules/p/README.md", "[x](gone.md)");
		put("demo/_archive/old/README.md", "[x](gone.md)");
		expect(defects()).toEqual([]);
	});
});

describe("cli", () => {
	test("lists only folders holding a plugin manifest", () => {
		mkdirSync(join(root, "_archive"));
		expect(listPlugins(root)).toEqual(["demo"]);
	});
	test("exit 0 when clean: one total line, capitals per file on request", () => {
		put("demo/README.md", "NEVER");
		const run = cli("demo");
		expect(run.code).toBe(0);
		expect(run.out.trim().split("\n")).toHaveLength(1);
		expect(cli("demo", "--details").out).toMatch(/1\s+demo\/README\.md/);
	});
	test("exit 2 on an unknown option", () => {
		expect(cli("--nope").code).toBe(2);
	});
	test("exit 1 on a defect, without argument = all plugins", () => {
		put("demo/README.md", "[x](gone.md)");
		const run = cli();
		expect(run.code).toBe(1);
		expect(run.out).toContain("demo/README.md");
		expect(run.out).toContain("gone.md");
	});
	test("exit 2 on an unknown plugin", () => {
		expect(cli("nope").code).toBe(2);
	});
});
