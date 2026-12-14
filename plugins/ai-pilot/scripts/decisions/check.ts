#!/usr/bin/env bun
/**
 * Check the decision journal `docs/decisions/index.json` and `replaced.json`: one text file per decision, every
 * bullet of docs/decisions.md (closed history, while that file exists) has its identical text file (decisions newer
 * than that file have no bullet), unique ids, valid
 * values, links with both ends, valid JSON one object per line, no draft rule. When the project has
 * `scripts/check/private.ts`, it also runs it on docs/decisions (private data). Read-only. Self-contained.
 *
 * Usage: bun check.ts [--root <folder>] [--skip-private]
 *
 * Exit code: 0 sound, 1 at least one defect, 2 the check could not run.
 */
import { existsSync, readFileSync } from "node:fs";
import { join } from "node:path";
import { journalDefects, readSource } from "./lib/decisions-check";
import { DECISIONS_DIR, INDEX_FILE, REPLACED_FILE } from "./lib/decisions-files";
import { stop } from "./lib/stop";

const args = process.argv.slice(2);
const rootAt = args.indexOf("--root");
const root = rootAt >= 0 ? (args[rootAt + 1] ?? "") : process.cwd();
const index = join(root, DECISIONS_DIR, INDEX_FILE);
const replaced = join(root, DECISIONS_DIR, REPLACED_FILE);
if (!existsSync(index)) stop("Check not done: no docs/decisions/index.json");
const defects = journalDefects(root, readFileSync(index, "utf8"), readSource(root), existsSync(replaced) ? readFileSync(replaced, "utf8") : null);
const privateCheck = join(root, "scripts", "check", "private.ts");
if (!args.includes("--skip-private") && existsSync(privateCheck)) {
	const run = Bun.spawnSync(["bun", privateCheck, DECISIONS_DIR], { cwd: root });
	if (run.exitCode !== 0) defects.push(run.exitCode === 1 ? "private data found in docs/decisions (run scripts/check/private.ts docs/decisions)" : "private data check could not run (use --skip-private outside a git repository)");
}
for (const defect of defects) console.log(defect);
console.log(`Decisions: ${defects.length} defects`);
process.exit(defects.length > 0 ? 1 : 0);
