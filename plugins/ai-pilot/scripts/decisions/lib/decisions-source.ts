/**
 * The old journal: `docs/decisions.md`, one bullet per decision (`- **YYYY-MM-DD** — text`).
 */
import type { DecisionBullet } from "../interfaces/decisions";

const BULLET = /^- \*\*(\d{4}-\d{2}-\d{2})\*\*\s+[—–-]\s+\S/;
const PREFIX = /^- \*\*[\d-]+\*\*\s+[—–-]\s+/;
const STOP = new Set(["a", "an", "the", "is", "are", "to", "of", "in", "on", "for", "and", "or", "with", "by", "at", "as", "it", "its", "be", "this", "that", "from", "not", "no", "we", "our", "all", "every"]);

/**
 * Bullets of a Markdown journal, in order. A line that starts like a bullet but cannot be read is returned in `unreadable`.
 *
 * @param markdown - Content of `docs/decisions.md`
 */
export function readBullets(markdown: string): { bullets: DecisionBullet[]; unreadable: number[] } {
	const bullets: DecisionBullet[] = [];
	const unreadable: number[] = [];
	markdown.split("\n").forEach((line, index) => {
		if (!line.startsWith("- ")) return;
		const match = BULLET.exec(line);
		if (match?.[1]) bullets.push({ date: match[1], line });
		else unreadable.push(index + 1);
	});
	return { bullets, unreadable };
}

/**
 * The bullet without its date prefix and without markdown emphasis.
 *
 * @param line - The bullet line
 */
export const bodyOf = (line: string): string => line.replace(PREFIX, "").replace(/\*\*|`/g, "");

/**
 * A short stable id from the opening words of a decision: lower case, `a-z0-9-`, 40 characters at most.
 *
 * @param line - The bullet line
 */
export function slugOf(line: string): string {
	const text = bodyOf(line);
	const plain = text.replace(/\([^)]*\)?/g, " ");
	const head = plain.split(/\.\s|[;—–«]/)[0] ?? plain;
	const words = head.toLowerCase().normalize("NFD").replace(/\p{M}/gu, "").replace(/[^a-z0-9]+/g, " ").trim().split(" ");
	const kept = words.filter((word) => word !== "" && !STOP.has(word));
	return kept.slice(0, 5).join("-").slice(0, 40).replace(/-+$/, "") || "decision";
}
