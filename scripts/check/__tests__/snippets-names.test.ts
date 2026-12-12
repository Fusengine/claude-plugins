/**
 * Names and versions a hostile page may write to reach the install list: a tarball file
 * name that reads like a tag, an import naming another source, an inherited object key.
 */
import { afterAll, expect, test } from "bun:test";
import { mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { checkSnippets } from "../lib/check-snippets";
import { isPlainRange } from "../lib/snippet-ranges";

const root = mkdtempSync(join(tmpdir(), "check-snippets-names-"));
/** A registry that knows every name: only the script itself can refuse one. */
const registry = Bun.serve({ port: 0, fetch: () => Response.json({ version: "1.0.0" }) });

afterAll(() => {
	registry.stop(true);
	rmSync(root, { recursive: true, force: true });
});

test.each(["evil.tgz", "1.0.0.tgz", "evil.tar.gz", "evil.TGZ"])("%s is a tarball file for bun, not a tag: refused", (text) => {
	expect(isPlainRange(text)).toBe(false);
});

test("an import naming a source never reaches the install list, an inherited object key does not stop the check", async () => {
	const plugin = join(root, "demo");
	mkdirSync(plugin);
	writeFileSync(join(plugin, "README.md"), '```ts\nimport { a } from "zed@npm:evil";\nimport { b } from "constructor";\nvoid [a, b];\n```\n');
	let installed: [string, string][] = [];
	const install = async (dir: string) => {
		const { dependencies } = JSON.parse(readFileSync(join(dir, "package.json"), "utf8")) as { dependencies: Record<string, string> };
		installed = Object.entries(dependencies);
		return undefined;
	};
	const report = await checkSnippets("demo", plugin, { cache: join(root, "cache"), registry: `http://localhost:${registry.port}`, tsc: ["true"], install });
	expect(installed.sort()).toEqual([
		["@types/node", "latest"],
		["constructor", "latest"],
	]);
	expect(report.notChecked).toEqual([{ name: "zed@npm:evil", reason: "not a package name" }]);
});
