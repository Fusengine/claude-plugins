#!/usr/bin/env bun
/**
 * Check the npm packages named in the plugins' Markdown (install commands, MCP
 * server commands, package.json blocks): does each exist, what is its latest
 * version. Read-only; asks registry.npmjs.org, no key. Replaces `npm view` by hand.
 *
 * Usage (from the repo root):
 *   bun scripts/check/packages.ts                      all plugins
 *   bun scripts/check/packages.ts seo astro-expert     given plugins (folder names)
 *   bun scripts/check/packages.ts --details            also latest versions, older pinned
 *                                                      majors and private scopes
 *
 * Exit code: 0 clean, 1 at least one missing package, 2 unknown plugin or option, or
 * some packages not checked (network).
 * PLUGINS_DIR and NPM_REGISTRY override the folder and the registry (used by the tests).
 */
import { readFileSync } from "node:fs";
import { join } from "node:path";
import type { PackageStatus } from "./interfaces/package-check";
import { readArguments } from "./lib/arguments";
import { packageMentions } from "./lib/package-mentions";
import { markdownFiles, selectedPlugins } from "./lib/plugin-files";
import { lookupPackage, olderMajor } from "./lib/registry";

const PARALLEL = 12;
const registry = process.env.NPM_REGISTRY || "https://registry.npmjs.org";
const { values, options } = readArguments(["--details"]);

const mentions = selectedPlugins(values).flatMap(({ name: plugin, dir }) =>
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

const missing = mentions.filter((m) => status.get(m.name)?.state === "missing");
const hidden = mentions.filter((m) => status.get(m.name)?.state === "private");
const latest = new Map<string, string>();
const unchecked = new Map<string, string[]>();
for (const [name, result] of status) {
	if (result.state === "found") latest.set(name, result.latest);
	if (result.state === "unchecked") unchecked.set(result.reason, [...(unchecked.get(result.reason) ?? []), name]);
}
const older = new Map<string, string[]>();
for (const { name, range, place } of mentions) {
	const version = latest.get(name);
	if (!version || !olderMajor(range, version)) continue;
	const pin = `${name}@${range} -> ${version}`;
	older.set(pin, [...(older.get(pin) ?? []), place]);
}

if (options.has("--details")) {
	console.log("Latest versions:");
	for (const name of names) if (latest.has(name)) console.log(`  ${name} ${latest.get(name)}`);
	console.log("Older major pinned:");
	for (const [pin, places] of older) console.log(`  ${pin}  ${places.length}x, first ${places[0]}`);
	console.log("Private scope or workspace name:");
	for (const m of hidden) console.log(`  ${m.name}  ${m.place}`);
}
let skipped = 0;
for (const [reason, list] of unchecked) {
	const first = mentions.find((m) => list.includes(m.name));
	console.log(`not checked ${list.length} packages, first ${first?.name}  ${first?.place}  (${reason})`);
	skipped += list.length;
}
for (const m of missing) console.log(`missing     ${m.name}  ${m.place}`);
console.log(
	`Missing: ${missing.length}, not checked: ${skipped} (${names.length} packages, ${older.size} older majors, ${hidden.length} private scope)`,
);
process.exit(missing.length > 0 ? 1 : skipped > 0 ? 2 : 0);
