#!/usr/bin/env bun
/**
 * Check the npm packages named in the plugins' Markdown (install commands, MCP
 * server commands, package.json blocks): does each exist, what is its latest
 * version. Read-only; asks registry.npmjs.org, no key. Replaces `npm view` by hand.
 *
 * Usage (from the repo root):
 *   bun scripts/check/packages.ts                      all plugins
 *   bun scripts/check/packages.ts seo astro-expert     given plugins (folder names)
 *
 * Exit code: 0 clean, 1 at least one missing package, 2 unknown plugin or some
 * packages not checked (network). Older pinned majors are information.
 * PLUGINS_DIR and NPM_REGISTRY override the folder and the registry (used by the tests).
 */
import { readFileSync } from "node:fs";
import { join } from "node:path";
import type { PackageStatus } from "./interfaces/package-check";
import { packageMentions } from "./lib/package-mentions";
import { markdownFiles, selectedPlugins } from "./lib/plugin-files";
import { lookupPackage, olderMajor } from "./lib/registry";

const PARALLEL = 12;
const registry = process.env.NPM_REGISTRY || "https://registry.npmjs.org";

const mentions = selectedPlugins().flatMap(({ name: plugin, dir }) =>
	markdownFiles(dir).flatMap((file) =>
		packageMentions(readFileSync(join(dir, file), "utf8")).map((m) => ({ ...m, place: `${plugin}/${file}:${m.line}` })),
	),
);
const names = [...new Set(mentions.map((m) => m.name))].sort();
const status = new Map<string, PackageStatus>();
const queue = names.values();
await Promise.all(
	Array.from({ length: PARALLEL }, async () => {
		for (const name of queue) status.set(name, await lookupPackage(name, registry));
	}),
);

const inState = (state: PackageStatus["state"]) => mentions.filter((m) => status.get(m.name)?.state === state);

console.log("Latest versions:");
const older = new Map<string, string[]>();
for (const name of names) {
	const found = status.get(name);
	if (found?.state !== "found") continue;
	console.log(`  ${name} ${found.latest}`);
	for (const m of mentions.filter((m) => m.name === name && olderMajor(m.range, found.latest))) {
		const pin = `${name}@${m.range} -> ${found.latest}`;
		older.set(pin, [...(older.get(pin) ?? []), m.place]);
	}
}
console.log(`\nOlder major pinned (information): ${older.size}`);
for (const [pin, places] of older) console.log(`  ${pin}  ${places.length}x, first ${places[0]}`);

const hidden = inState("private");
console.log(`\nPrivate scope or workspace name (information): ${hidden.length}`);
for (const m of hidden) console.log(`  ${m.name}  ${m.place}`);

const unchecked = inState("unchecked");
console.log(`\nNot checked: ${unchecked.length}`);
for (const m of unchecked) {
	const result = status.get(m.name);
	console.log(`not checked ${m.name}  ${m.place}  (${result?.state === "unchecked" ? result.reason : ""})`);
}

const missing = inState("missing");
console.log(`\nMissing: ${missing.length} (${names.length} packages, ${mentions.length} mentions)`);
for (const m of missing) console.log(`missing     ${m.name}  ${m.place}`);
process.exit(missing.length > 0 ? 1 : unchecked.length > 0 ? 2 : 0);
