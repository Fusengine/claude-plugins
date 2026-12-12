/**
 * Converts `docs/decisions.md` into the index and one text file per bullet. A bullet already converted (a text file
 * holds exactly its line) is left alone, so a second run adds only new bullets and never touches a reviewed rule.
 */
import { readFileSync } from "node:fs";
import { join } from "node:path";
import type { DecisionJournal, DecisionNeuron } from "../interfaces/decisions";
import { makeNeuron, readJournal, readText, SOURCE_FILE, writeJournal, writeText } from "./decisions-files";
import { bodyOf, readBullets, slugOf } from "./decisions-source";

/** A rule drafted from the bullet itself, cut at 200 characters. Never final. */
function draftRule(line: string): string {
	const text = bodyOf(line);
	return text.length <= 200 ? text : `${text.slice(0, 199).trimEnd()}…`;
}

/**
 * What a conversion does; with `apply` it writes.
 *
 * @param root - Project folder holding `docs/decisions.md`
 * @param apply - Write the files (default: only report)
 * @returns Counts and the new ids
 */
export function convert(root: string, apply: boolean): { bullets: number; kept: number; added: string[]; unreadable: number[] } {
	const { bullets, unreadable } = readBullets(readFileSync(join(root, SOURCE_FILE), "utf8"));
	const journal: DecisionJournal = readJournal(root) ?? { neurons: [], links: [] };
	const free = journal.neurons.map((neuron) => readText(root, neuron));
	const ids = new Set(journal.neurons.map((neuron) => neuron.id));
	const added: DecisionNeuron[] = [];
	let kept = 0;
	for (const { date, line } of bullets) {
		const at = free.indexOf(line);
		if (at >= 0) {
			free[at] = null;
			kept++;
			continue;
		}
		const base = slugOf(line);
		let id = base;
		for (let n = 2; ids.has(id); n++) id = `${base.slice(0, 39 - String(n).length).replace(/-+$/, "")}-${n}`;
		ids.add(id);
		const neuron: DecisionNeuron = { ...makeNeuron(id, draftRule(line), date), draft: true };
		added.push(neuron);
		if (apply) writeText(root, neuron, line);
	}
	if (apply && added.length > 0) writeJournal(root, { neurons: [...journal.neurons, ...added], links: journal.links });
	return { bullets: bullets.length, kept, added: added.map((neuron) => neuron.id), unreadable };
}
