/**
 * Reading and writing the journal: `docs/decisions/index.json` (active decisions, the only file a session loads),
 * `docs/decisions/replaced.json` (replaced decisions and the links that start from them) and the text files.
 */
import { existsSync, mkdirSync, readFileSync, unlinkSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import type { DecisionJournal, DecisionLink, DecisionNeuron } from "../interfaces/decisions";

export const DECISIONS_DIR = join("docs", "decisions");
export const INDEX_FILE = "index.json";
export const REPLACED_FILE = "replaced.json";
/** The old Markdown journal, relative to the project. */
export const SOURCE_FILE = join("docs", "decisions.md");
/** A decision id: lower case, `a-z0-9-`, 40 characters at most. */
export const ID_PATTERN = /^[a-z0-9][a-z0-9-]{0,39}$/;
/** A decision date. */
export const DAY_PATTERN = /^\d{4}-\d{2}-\d{2}$/;
export const NOTE =
	"One neuron per decision: rule = the rule that applies. Its original text (the owner's words, the context) is docs/decisions/<file>. A field a neuron omits has the value in defaults. Replaced decisions and their replaced_by links (from old to new) are in docs/decisions/replaced.json.";
export const REPLACED_NOTE =
	"Replaced decisions (status replaced) and the links that start from them. Not loaded at session start; ids and links resolve together with index.json.";

type TextRef = Pick<DecisionNeuron, "date" | "id" | "file">;

/**
 * Name of the text file of a decision, relative to `docs/decisions/`.
 *
 * @param neuron - The decision (or its date and id)
 */
export const textName = (neuron: TextRef): string => neuron.file ?? `${neuron.date}-${neuron.id}.txt`;

/** Path of the text file of a decision, relative to the project. */
export const textPath = (neuron: TextRef): string => join(DECISIONS_DIR, textName(neuron));

/** The default value of the `file` field of a decision. */
export const defaultFile = (date: string, id: string): string => `${date}-${id}.txt`;

/** Weight of a decision in the memory plugin. */
export const WEIGHT = 0.4;

/**
 * A new active decision with every field of the format.
 *
 * @param id - Decision id
 * @param rule - The rule that applies
 * @param date - `YYYY-MM-DD`
 */
export const makeNeuron = (id: string, rule: string, date: string): DecisionNeuron => ({
	id,
	type: "decision",
	rule,
	scope: "project",
	weight: WEIGHT,
	status: "active",
	date,
	file: defaultFile(date, id),
});

/** Values a neuron field takes when the file does not write it (`file` is `<date>-<id>.txt`). */
export const DEFAULTS = { type: "decision", scope: "project", weight: WEIGHT, file: "<date>-<id>.txt" } as const;

/**
 * A neuron as read: every field of the format, the omitted ones filled with their default.
 *
 * @param raw - The neuron as written in the file
 */
export const fillNeuron = (raw: DecisionNeuron): DecisionNeuron => ({
	...raw,
	type: raw.type ?? DEFAULTS.type,
	scope: raw.scope ?? DEFAULTS.scope,
	weight: raw.weight ?? DEFAULTS.weight,
	file: raw.file ?? defaultFile(raw.date, raw.id),
});

/** A neuron as written: only the fields that differ from their default, in a fixed order. */
function stripNeuron(n: DecisionNeuron): object {
	const differs = <K extends keyof typeof DEFAULTS>(key: K, value: unknown) => (value === undefined || value === (key === "file" ? defaultFile(n.date, n.id) : DEFAULTS[key]) ? {} : { [key]: value });
	return { id: n.id, ...differs("type", n.type), rule: n.rule, ...differs("scope", n.scope), ...differs("weight", n.weight), status: n.status, date: n.date, ...differs("file", n.file), ...(n.draft ? { draft: true } : {}) };
}

/**
 * Reads one journal file, defaults filled in; entries that are not objects are left for the checker to report.
 *
 * @param text - Content of `index.json` or `replaced.json`
 */
export const parseJournal = (text: string): DecisionJournal => {
	const journal = JSON.parse(text) as DecisionJournal;
	if (Array.isArray(journal?.neurons)) journal.neurons = journal.neurons.map((n) => (n !== null && typeof n === "object" && !Array.isArray(n) ? fillNeuron(n) : n));
	return journal;
};

const readPart = (root: string, name: string): DecisionJournal | null => {
	const path = join(root, DECISIONS_DIR, name);
	return existsSync(path) ? parseJournal(readFileSync(path, "utf8")) : null;
};

/**
 * Reads the journal, both files merged, or null when there is neither file.
 *
 * @param root - Project folder
 * @throws When `replaced.json` exists without `index.json`: the journal is damaged and must not be rewritten
 */
export function readJournal(root: string): DecisionJournal | null {
	const index = readPart(root, INDEX_FILE);
	const replaced = readPart(root, REPLACED_FILE);
	if (!index) {
		if (replaced) throw new Error(`journal damaged: ${join(DECISIONS_DIR, INDEX_FILE)} is missing but ${REPLACED_FILE} exists; restore index.json, nothing was written`);
		return null;
	}
	return { neurons: [...index.neurons, ...(replaced?.neurons ?? [])], links: [...index.links, ...(replaced?.links ?? [])] };
}

/** One file: one object per line inside each of the two arrays. */
function render(note: string, neurons: object[], links: object[]): string {
	const lines = (list: object[]) => list.map((item) => JSON.stringify(item)).join(",\n") + (list.length > 0 ? "\n" : "");
	return `{\n"note": ${JSON.stringify(note)},\n"defaults": ${JSON.stringify(DEFAULTS)},\n"neurons": [\n${lines(neurons)}],\n"links": [\n${lines(links)}]\n}\n`;
}

/**
 * Writes the journal: active decisions in `index.json`, replaced ones in `replaced.json` with the links that start
 * from them (a link that starts from an active decision stays in `index.json`). No replaced decision: no `replaced.json`.
 *
 * @param root - Project folder
 * @param journal - What to write, both files merged
 */
export function writeJournal(root: string, journal: DecisionJournal): void {
	const gone = new Set(journal.neurons.filter((neuron) => neuron.status === "replaced").map((neuron) => neuron.id));
	const fromGone = (link: DecisionLink) => gone.has(link.from);
	mkdirSync(join(root, DECISIONS_DIR), { recursive: true });
	const active = journal.neurons.filter((neuron) => !gone.has(neuron.id));
	writeFileSync(join(root, DECISIONS_DIR, INDEX_FILE), render(NOTE, active.map(stripNeuron), journal.links.filter((link) => !fromGone(link))));
	const path = join(root, DECISIONS_DIR, REPLACED_FILE);
	if (gone.size === 0) {
		if (existsSync(path)) unlinkSync(path);
		return;
	}
	writeFileSync(path, render(REPLACED_NOTE, journal.neurons.filter((neuron) => gone.has(neuron.id)).map(stripNeuron), journal.links.filter(fromGone)));
}

/**
 * Writes the text file of a decision.
 *
 * @param root - Project folder
 * @param neuron - The decision
 * @param text - Its text, without final line break
 */
export function writeText(root: string, neuron: TextRef, text: string): void {
	mkdirSync(join(root, DECISIONS_DIR), { recursive: true });
	writeFileSync(join(root, textPath(neuron)), `${text}\n`);
}

/**
 * The text of one decision without its final line break, or null when the file is missing.
 *
 * @param root - Project folder
 * @param neuron - The decision
 */
export function readText(root: string, neuron: TextRef): string | null {
	const path = join(root, textPath(neuron));
	return existsSync(path) ? readFileSync(path, "utf8").replace(/\n$/, "") : null;
}
