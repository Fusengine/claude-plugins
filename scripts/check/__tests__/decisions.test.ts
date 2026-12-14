/**
 * Tests of the decision journal: conversion, second run, add, check.
 */
import { afterEach, beforeEach, describe, expect, test } from "bun:test";
import { existsSync, mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { addDecision, setRule } from "../../../plugins/ai-pilot/scripts/decisions/lib/decisions-add";
import { journalDefects, readSource } from "../../../plugins/ai-pilot/scripts/decisions/lib/decisions-check";
import { convert } from "../../../plugins/ai-pilot/scripts/decisions/lib/decisions-convert";
import { readJournal } from "../../../plugins/ai-pilot/scripts/decisions/lib/decisions-files";
import { readBullets, slugOf } from "../../../plugins/ai-pilot/scripts/decisions/lib/decisions-source";

const A = "- **2026-11-09** — All Haiku agents move to Sonnet with `effort: low` (owner: « on passe »).";
const B = "- **2026-11-10** — Plugin `fuse-devops` ships without hooks; « no hook » stays.";
let root = "";
const md = (...lines: string[]) => writeFileSync(join(root, "docs", "decisions.md"), `# Owner decisions\n\nIntro.\n\n${lines.join("\n")}\n`);
const part = (name: string) => (existsSync(join(root, "docs", "decisions", name)) ? readFileSync(join(root, "docs", "decisions", name), "utf8") : null);
const defects = () => journalDefects(root, part("index.json") ?? "", readSource(root), part("replaced.json"));
const setAll = () => {
	for (const n of readJournal(root)?.neurons ?? []) setRule(root, n.id, `Rule of ${n.id}.`);
};

beforeEach(() => {
	root = mkdtempSync(join(tmpdir(), "decisions-"));
	mkdirSync(join(root, "docs"));
});
afterEach(() => rmSync(root, { recursive: true, force: true }));

describe("source", () => {
	test("reads bullets and flags unreadable ones", () => {
		const read = readBullets(`# T\n${A}\n- not a dated bullet\n`);
		expect(read.bullets).toEqual([{ date: "2026-11-09", line: A }]);
		expect(read.unreadable).toEqual([3]);
	});
	test("slug is short and stable", () => {
		expect(slugOf(A)).toBe("haiku-agents-move-sonnet-effort");
		expect(slugOf(A)).toBe(slugOf(A));
	});
});

describe("convert", () => {
	test("dry run writes nothing", () => {
		md(A, B);
		expect(convert(root, false).added).toHaveLength(2);
		expect(readJournal(root)).toBeNull();
	});
	test("apply keeps every bullet word for word and a second run adds nothing", () => {
		md(A, B);
		convert(root, true);
		const [first] = readJournal(root)?.neurons ?? [];
		expect(readFileSync(join(root, "docs", "decisions", `${first?.date}-${first?.id}.txt`), "utf8")).toBe(`${A}\n`);
		const again = convert(root, true);
		expect(again.added).toEqual([]);
		expect(again.kept).toBe(2);
	});
	test("a new bullet is added and a reviewed rule is never overwritten", () => {
		md(A);
		convert(root, true);
		setAll();
		md(A, B);
		expect(convert(root, true).added).toHaveLength(1);
		expect(readJournal(root)?.neurons[0]?.rule).toBe("Rule of haiku-agents-move-sonnet-effort.");
	});
	test("two bullets with the same opening get distinct ids", () => {
		md(A, A.replace("2026-11-09", "2026-11-10"));
		convert(root, true);
		const ids = readJournal(root)?.neurons.map((n) => n.id) ?? [];
		expect(new Set(ids).size).toBe(2);
	});
});

describe("check", () => {
	test("a sound journal has no defect, a draft rule is one", () => {
		md(A, B);
		convert(root, true);
		expect(defects().join()).toContain("still a draft");
		setAll();
		expect(defects()).toEqual([]);
	});
	test("a changed text, a lost text file and a broken link are defects", () => {
		md(A, B);
		convert(root, true);
		setAll();
		const [first] = readJournal(root)?.neurons ?? [];
		const file = join(root, "docs", "decisions", `${first?.date}-${first?.id}.txt`);
		writeFileSync(file, "- **2026-11-09** — changed\n");
		expect(defects().join()).toContain("has no identical text file");
		rmSync(file);
		expect(defects().join()).toContain("is missing");
	});
	test("a decision newer than the old file has no bullet and is accepted", () => {
		md(A);
		convert(root, true);
		setAll();
		addDecision(root, { id: "newer", rule: "r", text: "t", date: "2026-12-01", replaces: [], links: [] });
		expect(defects()).toEqual([]);
	});
	test("a bullet altered or duplicated in the old file is still a defect", () => {
		md(A, B);
		convert(root, true);
		setAll();
		addDecision(root, { id: "newer", rule: "r", text: "t", date: "2026-12-01", replaces: [], links: [] });
		md(A, B.replace("ships", "shipped"));
		expect(defects().join()).toContain("has no identical text file");
		md(A, B, B);
		expect(defects().join()).toContain("has no identical text file");
	});
	test("add links, marks the old decision replaced, and the check stays green", () => {
		md(A);
		convert(root, true);
		setAll();
		const old = readJournal(root)?.neurons[0]?.id ?? "";
		md(A, B);
		addDecision(root, { id: "no-hooks", rule: "No hooks.", text: B.replace(/^- \*\*[\d-]+\*\* — /, ""), date: "2026-11-10", replaces: [old], links: [{ type: "because", to: old }] });
		const journal = readJournal(root);
		expect(journal?.neurons.find((n) => n.id === old)?.status).toBe("replaced");
		expect(journal?.links.find((l) => l.type === "replaced_by")).toEqual({ from: old, to: "no-hooks", type: "replaced_by", weight: 1 });
		expect(defects()).toEqual([]);
	});
	test("a replaced decision and its links leave index.json for replaced.json, both files resolve", () => {
		md(A);
		convert(root, true);
		setAll();
		const old = readJournal(root)?.neurons[0]?.id ?? "";
		addDecision(root, { id: "no-hooks", rule: "No hooks.", text: "x", date: "2026-11-10", replaces: [old], links: [] });
		const index = JSON.parse(part("index.json") ?? "{}") as { neurons: Array<{ id: string }>; links: unknown[] };
		const gone = JSON.parse(part("replaced.json") ?? "{}") as { neurons: Array<{ id: string }>; links: unknown[] };
		expect(index.neurons.map((n) => n.id)).toEqual(["no-hooks"]);
		expect(index.links).toEqual([]);
		expect(gone.neurons.map((n) => n.id)).toEqual([old]);
		expect(gone.links).toHaveLength(1);
		writeFileSync(join(root, "docs", "decisions", "replaced.json"), (part("replaced.json") ?? "").replace('"status":"replaced"', '"status":"active"'));
		expect(defects().join()).toContain("in replaced.json but not replaced");
	});
	test("index.json missing while replaced.json exists: the journal is damaged, nothing is rewritten or deleted", () => {
		md(A);
		convert(root, true);
		setAll();
		const old = readJournal(root)?.neurons[0]?.id ?? "";
		addDecision(root, { id: "no-hooks", rule: "No hooks.", text: "x", date: "2026-11-10", replaces: [old], links: [] });
		const kept = part("replaced.json");
		rmSync(join(root, "docs", "decisions", "index.json"));
		expect(() => readJournal(root)).toThrow(/damaged/);
		expect(() => convert(root, true)).toThrow(/damaged/);
		expect(() => setRule(root, old, "r")).toThrow(/damaged/);
		expect(part("replaced.json")).toBe(kept);
		expect(part("index.json")).toBeNull();
	});
	test("fields equal to their default are not written, one defaults line states them, reading fills them back", () => {
		md(A);
		convert(root, true);
		setAll();
		const text = part("index.json") ?? "";
		expect(text).toContain('"defaults": {"type":"decision","scope":"project","weight":0.4,"file":"<date>-<id>.txt"}');
		const line = text.split("\n").find((l) => l.startsWith('{"id"')) ?? "";
		expect(Object.keys(JSON.parse(line.replace(/,$/, "")))).toEqual(["id", "rule", "status", "date"]);
		const filled = readJournal(root)?.neurons[0];
		expect(filled).toMatchObject({ type: "decision", scope: "project", weight: 0.4 });
		expect(filled?.file).toBe(`${filled?.date}-${filled?.id}.txt`);
		expect(defects()).toEqual([]);
	});
	test("a value that differs from its default is written", () => {
		md(A);
		convert(root, true);
		setAll();
		const path = join(root, "docs", "decisions", "index.json");
		writeFileSync(path, readFileSync(path, "utf8").replace('"status":"active"', '"weight":0.9,"status":"active"'));
		expect(readJournal(root)?.neurons[0]?.weight).toBe(0.9);
		addDecision(root, { id: "other", rule: "r", text: "t", date: "2026-11-10", replaces: [], links: [] });
		expect(part("index.json") ?? "").toContain('"weight":0.9');
	});
	test("add refuses a taken id and an unknown link", () => {
		md(A);
		convert(root, true);
		const id = readJournal(root)?.neurons[0]?.id ?? "";
		const base = { rule: "r", text: "t", date: "2026-11-10", replaces: [], links: [] };
		expect(() => addDecision(root, { ...base, id })).toThrow();
		expect(() => addDecision(root, { ...base, id: "x", replaces: ["nope"] })).toThrow();
	});
	test("a replaced decision without its link is a defect", () => {
		md(A);
		convert(root, true);
		setAll();
		const path = join(root, "docs", "decisions", "index.json");
		writeFileSync(path, readFileSync(path, "utf8").replace('"status":"active"', '"status":"replaced"'));
		expect(defects().join()).toContain("replaced without a replaced_by link");
	});
	test("an entry that is not an object is a defect, not a crash", () => {
		const text = '{\n"note": "x",\n"neurons": [\nnull\n],\n"links": [\n]\n}\n';
		expect(journalDefects(root, text, null)).toContain("index.json has an entry that is not an object");
	});
});
