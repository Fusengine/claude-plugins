#!/usr/bin/env bun
/**
 * The decision journal as `docs/decisions/index.json` (one neuron per decision, rule + link) and one text file per
 * decision. Self-contained: works in any project, needs nothing but Bun.
 *
 * Usage (from the project, or with --root <folder> after the command):
 *   bun decisions.ts                      dry run: what converting docs/decisions.md would add
 *   bun decisions.ts --apply              convert; new bullets get a draft rule (the check fails until each is set)
 *   bun decisions.ts rule <id> "<rule>"   set the rule of a decision, clears its draft mark
 *   bun decisions.ts add --id <slug> --rule "<rule>" --text "<owner words + context>"
 *        [--date YYYY-MM-DD] [--replaces id,id] [--because id] [--exception id] [--related id] [--apply]
 *
 * `add` in a project that still has only docs/decisions.md is a dry run: it converts that file first, and only with
 * --apply. The old file is never deleted or changed.
 *
 * Exit code: 0 done, 2 refused or could not run.
 */
import { existsSync } from "node:fs";
import { join } from "node:path";
import type { LinkType } from "./interfaces/decisions";
import { addDecision, checkNewDecision, setRule } from "./lib/decisions-add";
import { convert } from "./lib/decisions-convert";
import { DECISIONS_DIR, INDEX_FILE, SOURCE_FILE, textPath } from "./lib/decisions-files";
import { stop } from "./lib/stop";

const args = process.argv.slice(2);
const flag = (name: string): string | undefined => {
	const at = args.indexOf(name);
	return at >= 0 ? args[at + 1] : undefined;
};
const root = flag("--root") ?? process.cwd();
const apply = args.includes("--apply");
const command = args[0] === "add" || args[0] === "rule" ? args[0] : "convert";
const unconverted = existsSync(join(root, SOURCE_FILE)) && !existsSync(join(root, DECISIONS_DIR, INDEX_FILE));

/** `add` in a project with only the old file: convert it first (--apply), or say what would happen. */
function convertFirst(): boolean {
	const plan = convert(root, apply);
	console.log(`${apply ? "Converted" : "Dry run: would convert"} ${SOURCE_FILE}: ${plan.bullets} bullets, each with a draft rule to set (decisions.ts rule <id> "<rule>"); the old file is kept as it is.`);
	if (!apply) console.log("Nothing written. Run the same command with --apply to convert and add.");
	return apply;
}

try {
	if (command === "rule") {
		setRule(root, args[1] ?? "", args[2] ?? "");
		console.log(`rule set: ${args[1]}`);
	} else if (command === "add") {
		const links = (["because", "exception", "related"] as const).flatMap((type) => (flag(`--${type}`) ? [{ type, to: flag(`--${type}`) as string }] : []));
		const input = {
			id: flag("--id") ?? "",
			rule: flag("--rule") ?? "",
			text: flag("--text") ?? "",
			date: flag("--date") ?? new Date().toISOString().slice(0, 10),
			replaces: (flag("--replaces") ?? "").split(",").filter(Boolean),
			links: links as Array<{ type: Exclude<LinkType, "replaced_by">; to: string }>,
		};
		// A refused add writes nothing: check it against the ids the conversion would create, before converting.
		if (unconverted) checkNewDecision(input, new Set(convert(root, false).added));
		if (unconverted && !convertFirst()) process.exit(0);
		const neuron = addDecision(root, input);
		console.log(`added: ${neuron.id} (${textPath(neuron)})`);
	} else {
		if (!existsSync(join(root, SOURCE_FILE))) stop(`No ${SOURCE_FILE} to convert`);
		const done = convert(root, apply);
		console.log(`${apply ? "Written" : "Dry run"}: ${done.bullets} bullets, ${done.kept} already converted, ${done.added.length} new`);
		for (const id of done.added) console.log(`  + ${id}`);
		if (done.unreadable.length > 0) stop(`Unreadable bullets at lines: ${done.unreadable.join(", ")}`);
	}
} catch (error) {
	stop((error as Error).message);
}
