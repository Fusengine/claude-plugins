/** Types of the decision journal (`docs/decisions/index.json`, `docs/decisions/replaced.json`). */

/** How two decisions relate; `replaced_by` goes from the old decision to the new one. */
export type LinkType = "replaced_by" | "because" | "exception" | "related";

/** One decision: the rule that applies, and where its original text is. */
export interface DecisionNeuron {
	id: string;
	type: "decision";
	rule: string;
	scope: "project";
	weight: number;
	status: "active" | "replaced";
	date: string;
	/** Bare name of the text file, relative to `docs/decisions/`: `<date>-<id>.txt`. */
	file?: string;
	/** Placeholder rule written by the converter; the check fails until a person replaces it. */
	draft?: true;
}

/** A relation the journal itself states. */
export interface DecisionLink {
	from: string;
	to: string;
	type: LinkType;
	weight: number;
}

/** The whole journal, both files merged: active decisions come from `index.json`, replaced ones from `replaced.json`. */
export interface DecisionJournal {
	neurons: DecisionNeuron[];
	links: DecisionLink[];
}

/** One bullet of the old Markdown journal: its date and the line word for word. */
export interface DecisionBullet {
	date: string;
	line: string;
}
