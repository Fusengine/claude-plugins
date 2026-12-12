/**
 * Defects of a decision journal. Read-only; every defect is one short line, never a rule or a text.
 */
import { existsSync, readFileSync, readdirSync } from "node:fs";
import { join } from "node:path";
import type { DecisionJournal, DecisionNeuron } from "../interfaces/decisions";
import { DAY_PATTERN as DAY, DECISIONS_DIR, DEFAULTS, ID_PATTERN as ID, parseJournal, readText, SOURCE_FILE, textName } from "./decisions-files";
import { readBullets } from "./decisions-source";

const LINKS = ["replaced_by", "because", "exception", "related"];

/** A journal file must be valid JSON with one object per line inside each array. */
function formatDefects(text: string): string[] {
	const lines = text.split("\n");
	const bad: string[] = [];
	let inside = false;
	lines.forEach((line, index) => {
		if (/^"(neurons|links)": \[$/.test(line)) inside = true;
		else if (line === "]," || line === "]") inside = false;
		else if (inside) {
			try {
				if (typeof JSON.parse(line.replace(/,$/, "")) !== "object") throw new Error();
			} catch {
				bad.push(`line ${index + 1} of a journal file is not one JSON object`);
			}
		}
	});
	return bad;
}

/** Links with both ends, known types, and a replaced decision with its replaced_by link. */
function linkDefects(journal: DecisionJournal): string[] {
	const found: string[] = [];
	const ids = new Set(journal.neurons.map((neuron) => neuron.id));
	for (const { from, to, type, weight } of journal.links) {
		const at = `link ${from} -> ${to}`;
		if (!ids.has(from) || !ids.has(to)) found.push(`${at}: an end does not exist`);
		if (from === to) found.push(`${at}: links to itself`);
		if (!LINKS.includes(type)) found.push(`${at}: unknown type`);
		if (typeof weight !== "number" || weight < 0 || weight > 1) found.push(`${at}: weight out of range`);
	}
	const replaced = new Set(journal.links.filter((link) => link.type === "replaced_by").map((link) => link.from));
	for (const neuron of journal.neurons) {
		if (neuron.status === "replaced" && !replaced.has(neuron.id)) found.push(`${neuron.id}: replaced without a replaced_by link`);
		if (neuron.status === "active" && replaced.has(neuron.id)) found.push(`${neuron.id}: active but has a replaced_by link`);
	}
	return found;
}

/** A written value of a neuron must be valid: type, scope, weight (0 to 1), status, and `file` a bare `.txt` name. */
function valueDefects(neuron: DecisionNeuron): string[] {
	const found: string[] = [];
	if (neuron.type !== DEFAULTS.type) found.push(`${neuron.id}: bad type`);
	if (neuron.scope !== DEFAULTS.scope) found.push(`${neuron.id}: bad scope`);
	if (typeof neuron.weight !== "number" || !(neuron.weight >= 0 && neuron.weight <= 1)) found.push(`${neuron.id}: bad weight`);
	if (neuron.status !== "active" && neuron.status !== "replaced") found.push(`${neuron.id}: bad status`);
	if (typeof neuron.file !== "string" || !/^[\w.-]+\.txt$/.test(neuron.file) || neuron.file.includes("..")) found.push(`${neuron.id}: bad file`);
	return found;
}

/** Parses one file of the journal; a defect line instead when it cannot be read. */
function parsePart(text: string, name: string): { journal: DecisionJournal } | { defect: string } {
	try {
		const journal = parseJournal(text);
		if (!Array.isArray(journal?.neurons) || !Array.isArray(journal?.links)) return { defect: `${name} has no neurons and links arrays` };
		const entries: unknown[] = [...journal.neurons, ...journal.links];
		if (entries.some((entry) => entry === null || typeof entry !== "object" || Array.isArray(entry))) return { defect: `${name} has an entry that is not an object` };
		return { journal };
	} catch {
		return { defect: `${name} is not valid JSON` };
	}
}

/** Each decision is in the file of its status (active: index.json, replaced: replaced.json), and so is each link by its start. */
function placementDefects(index: DecisionJournal, replaced: DecisionJournal): string[] {
	const found: string[] = [];
	for (const neuron of index.neurons) if (neuron.status !== "active") found.push(`${neuron.id}: in index.json but not active`);
	for (const neuron of replaced.neurons) if (neuron.status !== "replaced") found.push(`${neuron.id}: in replaced.json but not replaced`);
	const gone = new Set(replaced.neurons.map((neuron) => neuron.id));
	for (const link of index.links) if (gone.has(link.from)) found.push(`link ${link.from} -> ${link.to}: starts from a replaced decision, belongs in replaced.json`);
	for (const link of replaced.links) if (!gone.has(link.from)) found.push(`link ${link.from} -> ${link.to}: starts from an active decision, belongs in index.json`);
	return found;
}

/**
 * Checks the journal of a project, both files together.
 *
 * @param root - Project folder
 * @param indexText - Content of `docs/decisions/index.json`
 * @param source - The old `docs/decisions.md` content, when it still exists
 * @param replacedText - Content of `docs/decisions/replaced.json`, when it exists
 * @returns The defects, empty when the journal is sound
 */
export function journalDefects(root: string, indexText: string, source: string | null, replacedText: string | null = null): string[] {
	const found = formatDefects(indexText);
	const first = parsePart(indexText, "index.json");
	if ("defect" in first) return [...found, first.defect];
	let journal = first.journal;
	if (replacedText !== null) {
		found.push(...formatDefects(replacedText));
		const second = parsePart(replacedText, "replaced.json");
		if ("defect" in second) return [...found, second.defect];
		found.push(...placementDefects(first.journal, second.journal));
		journal = { neurons: [...first.journal.neurons, ...second.journal.neurons], links: [...first.journal.links, ...second.journal.links] };
	}
	const seen = new Set<string>();
	for (const neuron of journal.neurons) {
		if (typeof neuron.id !== "string" || !ID.test(neuron.id) || seen.has(neuron.id)) found.push(`${neuron.id}: invalid or duplicate id`);
		seen.add(neuron.id);
		if (!DAY.test(neuron.date) || typeof neuron.rule !== "string" || neuron.rule.trim() === "") found.push(`${neuron.id}: bad date or empty rule`);
		if (neuron.draft) found.push(`${neuron.id}: rule is still a draft`);
		found.push(...valueDefects(neuron));
		if (readText(root, neuron) === null) found.push(`${neuron.id}: text file ${textName(neuron)} is missing`);
	}
	found.push(...linkDefects(journal));
	const dir = join(root, DECISIONS_DIR);
	const files = existsSync(dir) ? readdirSync(dir).filter((name) => name.endsWith(".txt")) : [];
	const named = new Set(journal.neurons.map(textName));
	for (const name of files) if (!named.has(name)) found.push(`${name}: text file without a decision`);
	if (files.length !== journal.neurons.length) found.push(`${journal.neurons.length} decisions but ${files.length} text files`);
	if (source !== null) found.push(...sourceDefects(root, journal, source));
	return found;
}

/** Every bullet of the old file has a text file holding exactly its line, and the counts match. */
function sourceDefects(root: string, journal: DecisionJournal, source: string): string[] {
	const { bullets, unreadable } = readBullets(source);
	const found = unreadable.map((line) => `docs/decisions.md line ${line}: a bullet that cannot be read`);
	const texts = journal.neurons.map((neuron) => readText(root, neuron));
	if (bullets.length !== journal.neurons.length) found.push(`${bullets.length} bullets but ${journal.neurons.length} decisions`);
	for (const { line } of bullets) {
		const at = texts.indexOf(line);
		if (at < 0) found.push(`bullet of ${line.slice(0, 16)} has no identical text file`);
		else texts[at] = null;
	}
	return found;
}

/** The old journal's content, or null. */
export const readSource = (root: string): string | null => (existsSync(join(root, SOURCE_FILE)) ? readFileSync(join(root, SOURCE_FILE), "utf8") : null);
