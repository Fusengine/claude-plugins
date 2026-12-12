/**
 * Tests for scripts/check/packages.ts against a local fake registry (no network):
 * a missing package fails the run, an unreachable registry is "not checked".
 */
import { afterAll, beforeEach, describe, expect, test } from "bun:test";
import { mkdirSync, mkdtempSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { lookupPackage, olderMajor } from "../lib/registry";

const CLI = join(import.meta.dir, "../packages.ts");
const PATHS: Record<string, unknown> = {
	"/react/latest": { version: "19.3.1" },
	"/@corp%2fui/latest": { version: "2.0.0" },
	"/-/org/corp/package": { "@corp/ui": "write" },
	"/-/org/private/package": {},
};
const server = Bun.serve({
	port: 0,
	fetch(request) {
		const { pathname } = new URL(request.url);
		if (pathname.startsWith("/broken")) return new Response("down", { status: 503 });
		const body = PATHS[pathname];
		return body ? Response.json(body) : Response.json("Not Found", { status: 404 });
	},
});
const registry = `http://localhost:${server.port}`;
const root = mkdtempSync(join(tmpdir(), "check-packages-"));
const readme = join(root, "demo/README.md");

beforeEach(() => mkdirSync(join(root, "demo/.claude-plugin"), { recursive: true }));
afterAll(() => {
	server.stop(true);
	rmSync(root, { recursive: true, force: true });
});

/** Run the CLI on a one-file plugin. */
async function cli(markdown: string, args: string[] = [], url = registry) {
	writeFileSync(join(root, "demo/.claude-plugin/plugin.json"), "{}");
	writeFileSync(readme, markdown);
	const env = { ...process.env, PLUGINS_DIR: root, NPM_REGISTRY: url };
	const run = Bun.spawn(["bun", CLI, ...args], { env, stdout: "pipe", stderr: "pipe" });
	const out = (await new Response(run.stdout).text()) + (await new Response(run.stderr).text());
	return { code: await run.exited, out };
}

describe("lookupPackage", () => {
	test.each([
		["react", { state: "found", latest: "19.3.1" }],
		["@corp/ui", { state: "found", latest: "2.0.0" }],
		["no-such-package", { state: "missing" }],
		["@corp/no-such-package", { state: "missing" }],
		["@no-such-scope/x", { state: "missing" }],
		["@private/x", { state: "private" }],
		["broken", { state: "unchecked", reason: "HTTP 503" }],
	])("%s", async (name, expected) => {
		expect(await lookupPackage(name, registry)).toEqual(expected as never);
	});
	test("unreachable registry is unchecked", async () => {
		expect((await lookupPackage("react", "http://localhost:1")).state).toBe("unchecked");
	});
});

test.each([
	["7", "8.1.0", true], ["^18.2.0", "19.0.0", true], ["~19.1", "19.3.1", false],
	["latest", "19.3.1", false], [">=16", "19.3.1", false], [undefined, "19.3.1", false],
])("olderMajor(%p, %p) is %p", (range, latest, expected) => {
	expect(olderMajor(range, latest)).toBe(expected);
});

describe("cli", () => {
	test("exit 0 when every package exists: one total line, older major on request", async () => {
		const run = await cli("`npm i react@18`");
		expect(run.code).toBe(0);
		expect(run.out.trim().split("\n")).toHaveLength(1);
		const full = await cli("`npm i react@18`", ["--details"]);
		expect(full.out).toMatch(/react@18 -> 19\.3\.1 .*demo\/README\.md:1/);
	});
	test("exit 1 on a missing package, with file and line", async () => {
		const run = await cli("\n`npm i react no-such-package`", ["demo"]);
		expect(run.code).toBe(1);
		expect(run.out).toMatch(/missing +no-such-package +demo\/README\.md:2/);
	});
	test("private scope is not a defect", async () => {
		const run = await cli("`npm i @private/x`", ["--details"]);
		expect(run.code).toBe(0);
		expect(run.out).toContain("@private/x");
	});
	test("exit 2 when a package could not be checked, never missing or clean", async () => {
		const run = await cli("`npm i react zod`", [], "http://localhost:1");
		expect(run.code).toBe(2);
		expect(run.out).toMatch(/not checked +2 packages, first react +demo\/README\.md:1/);
		expect(run.out).toContain("Missing: 0");
	});
	test("exit 2 on an unknown plugin", async () => {
		expect((await cli("", ["nope"])).code).toBe(2);
	});
});
