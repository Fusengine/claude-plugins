/**
 * Writing the next decision straight into the index, and setting a rule afterwards.
 */
import type { DecisionJournal, DecisionLink, DecisionNeuron, LinkType } from "../interfaces/decisions";
import { DAY_PATTERN as DAY, ID_PATTERN as ID, makeNeuron, readJournal, writeJournal, writeText } from "./decisions-files";

/** What to write for one new decision. `links` are `type:id` pairs from the new decision. */
export interface NewDecision {
	id: string;
	rule: string;
	text: string;
	date: string;
	replaces: string[];
	links: Array<{ type: Exclude<LinkType, "replaced_by">; to: string }>;
}

/**
 * Refuses a new decision before anything is written.
 *
 * @param input - The decision
 * @param known - Ids the journal holds (or will hold once converted)
 * @throws When the id or date is wrong, the id is taken, rule or text is empty, or a linked id does not exist
 */
export function checkNewDecision(input: NewDecision, known: ReadonlySet<string>): void {
	if (!ID.test(input.id) || known.has(input.id)) throw new Error(`id "${input.id}" is invalid or already used`);
	if (!DAY.test(input.date)) throw new Error("date must be YYYY-MM-DD");
	if (input.rule.trim() === "" || input.text.trim() === "") throw new Error("rule and text are required");
	const targets = [...input.replaces, ...input.links.map((link) => link.to)];
	const missing = targets.filter((id) => !known.has(id));
	if (missing.length > 0) throw new Error(`unknown id: ${missing.join(", ")}`);
}

/**
 * Adds a decision: its text file `- **date** — text`, its neuron, its links; each replaced decision becomes `replaced`.
 *
 * @param root - Project folder
 * @param input - The decision
 * @throws When the id or date is wrong, the id is taken, or a linked id does not exist
 */
export function addDecision(root: string, input: NewDecision): DecisionNeuron {
	const journal: DecisionJournal = readJournal(root) ?? { neurons: [], links: [] };
	checkNewDecision(input, new Set(journal.neurons.map((neuron) => neuron.id)));
	const neuron: DecisionNeuron = makeNeuron(input.id, input.rule.trim(), input.date);
	const links: DecisionLink[] = [
		...input.replaces.map((old): DecisionLink => ({ from: old, to: input.id, type: "replaced_by", weight: 1 })),
		...input.links.map((link): DecisionLink => ({ from: input.id, to: link.to, type: link.type, weight: 0.5 })),
	];
	for (const old of journal.neurons) if (input.replaces.includes(old.id)) old.status = "replaced";
	writeText(root, neuron, `- **${input.date}** — ${input.text.trim()}`);
	writeJournal(root, { neurons: [...journal.neurons, neuron], links: [...journal.links, ...links] });
	return neuron;
}

/**
 * Sets the rule of a decision and clears its `draft` mark.
 *
 * @param root - Project folder
 * @param id - The decision
 * @param rule - The new rule
 * @throws When the id is unknown
 */
export function setRule(root: string, id: string, rule: string): void {
	const journal = readJournal(root);
	const neuron = journal?.neurons.find((item) => item.id === id);
	if (!journal || !neuron || rule.trim() === "") throw new Error(`unknown id "${id}" or empty rule`);
	neuron.rule = rule.trim();
	delete neuron.draft;
	writeJournal(root, journal);
}
