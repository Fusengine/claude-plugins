/**
 * Tests of the written values of a neuron: type, scope, weight, status and file must be valid.
 */
import { afterEach, beforeEach, expect, test } from "bun:test";
import { mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { setRule } from "../../../plugins/ai-pilot/scripts/decisions/lib/decisions-add";
import { journalDefects, readSource } from "../../../plugins/ai-pilot/scripts/decisions/lib/decisions-check";
import { convert } from "../../../plugins/ai-pilot/scripts/decisions/lib/decisions-convert";
import { readJournal } from "../../../plugins/ai-pilot/scripts/decisions/lib/decisions-files";

const LINE = "- **2026-11-09** — Haiku agents move to Sonnet with `effort: low` (owner: « on passe »).";
let root = "";
const indexPath = () => join(root, "docs", "decisions", "index.json");
const defects = () => journalDefects(root, readFileSync(indexPath(), "utf8"), readSource(root));

beforeEach(() => {
	root = mkdtempSync(join(tmpdir(), "decisions-values-"));
	mkdirSync(join(root, "docs"));
	writeFileSync(join(root, "docs", "decisions.md"), `# Owner decisions\n\n${LINE}\n`);
	convert(root, true);
	for (const n of readJournal(root)?.neurons ?? []) setRule(root, n.id, `Rule of ${n.id}.`);
});
afterEach(() => rmSync(root, { recursive: true, force: true }));

/** Replaces the first occurrence of a text in the written index. */
const edit = (from: string, to: string) => writeFileSync(indexPath(), readFileSync(indexPath(), "utf8").replace(from, to));

test.each([
	['"weight":7,"status":"active"', "weight"],
	['"weight":"high","status":"active"', "weight"],
	['"type":"lesson","status":"active"', "type"],
	['"scope":"global","status":"active"', "scope"],
	['"status":"archived"', "status"],
	['"status":"active","file":"../x.txt"', "file"],
	['"status":"active","file":"sub/x.txt"', "file"],
])("a wrong written value is a defect: %s", (wrong, field) => {
	expect(defects()).toEqual([]);
	edit('"status":"active"', wrong);
	expect(defects().join()).toContain(`bad ${field}`);
});

test("valid written values are accepted", () => {
	edit('"status":"active"', '"weight":0.9,"status":"active"');
	expect(defects()).toEqual([]);
});
