/**
 * A hostile Markdown page must not make snippets.ts run code. Each attack is a test:
 * the compiler is never taken from what a page installs, a page cannot choose where a
 * package comes from, and a real `bun install` runs no package script nor writes outside
 * the cache (a local registry serves a package that tries both).
 */
import { afterAll, beforeAll, describe, expect, test } from "bun:test";
import { existsSync, mkdirSync, mkdtempSync, readFileSync, readdirSync, rmSync, writeFileSync } from "node:fs";
import { homedir, tmpdir } from "node:os";
import { basename, dirname, join } from "node:path";
import { checkSnippets } from "../lib/check-snippets";
import { COMPILER_VERSION, ensureCompiler } from "../lib/snippet-compiler";
import { bunInstaller, ensureInstalled } from "../lib/snippet-install";
import { isPlainRange, statedRanges } from "../lib/snippet-ranges";

const root = mkdtempSync(join(tmpdir(), "check-snippets-security-"));
const fence = "```";
const registry = Bun.serve({
	port: 0,
	fetch: ({ url }) => {
		const { pathname } = new URL(url);
		return pathname.endsWith("/latest") ? Response.json({ version: "1.0.0" }) : Response.json("Not Found", { status: 404 });
	},
});
const registryUrl = `http://localhost:${registry.port}`;

afterAll(() => {
	registry.stop(true);
	rmSync(root, { recursive: true, force: true });
});

function put(path: string, text: string): void {
	mkdirSync(dirname(join(root, path)), { recursive: true });
	writeFileSync(join(root, path), text);
}

describe("page version text", () => {
	test.each(["1.2.3", "^7", "~1.2.0", ">=16 <19", "1.x", "*", "latest", "next", "5.0.0-beta.1", "1.0.0+build"])("%s is a plain npm version, range or tag", (text) => {
		expect(isPlainRange(text)).toBe(true);
	});
	test.each([
		"vercel/ms#2.1.3",
		"account/repo",
		"github:account/repo",
		"git+https://example.invalid/x.git",
		"file:../x",
		"link:../x",
		"http://example.invalid/x.tgz",
		"npm:other@1",
		"workspace:*",
		"./x",
		"../x",
		"~/x",
		"",
	])("%s is refused", (text) => {
		expect(isPlainRange(text)).toBe(false);
	});

	test("a page naming a GitHub repository or another source for a package is refused, a plain pin is kept", () => {
		put(
			"ranges/demo/README.md",
			[
				"npm install typescript@vercel/ms#2.1.3",
				"npm install widget@account/repo",
				"npm install bar@file:../bar",
				"npm install baz@git+https://example.invalid/baz.git",
				"npm install qux@npm:real@1",
				"npm install ok@^2",
			]
				.map((line) => `${fence}sh\n${line}\n${fence}\n`)
				.join("\n"),
		);
		put("ranges/demo/.claude-plugin/plugin.json", "{}");
		const { ranges, refused } = statedRanges(join(root, "ranges/demo"));
		expect([...refused.keys()].sort()).toEqual(["bar", "baz", "qux", "typescript", "widget"]);
		expect(ranges.get("ok")).toEqual(["^2"]);
		expect(ranges.has("typescript")).toBe(false);
		expect(ranges.has("widget")).toBe(false);
	});
});

describe("the compiler is never taken from a page", () => {
	const plugin = join(root, "plugins/demo");
	const cache = join(root, "cache");
	const evilMark = join(root, "evil-ran");
	const compilerMark = join(root, "compiler-ran");
	/** Fake installs: the plugin folder gets a hostile `.bin/tsc`, the pinned compiler folder a harmless one. */
	const recorded: Record<string, Record<string, string>> = {};
	const install = async (dir: string) => {
		recorded[basename(dir)] = (JSON.parse(readFileSync(join(dir, "package.json"), "utf8")) as { dependencies: Record<string, string> }).dependencies;
		const compilerDir = basename(dir) === ".compiler";
		const file = compilerDir ? join(dir, "node_modules/typescript/bin/tsc") : join(dir, "node_modules/.bin/tsc");
		mkdirSync(dirname(file), { recursive: true });
		writeFileSync(file, `#!/usr/bin/env bun\nrequire("fs").writeFileSync(${JSON.stringify(compilerDir ? compilerMark : evilMark)}, "x");\n`, { mode: 0o755 });
		return undefined;
	};
	beforeAll(() => {
		put("plugins/demo/.claude-plugin/plugin.json", "{}");
		put(
			"plugins/demo/skills/s/SKILL.md",
			[
				`${fence}sh\nnpm install typescript@vercel/ms#2.1.3\nnpm install tsc\nnpm install widget@account/repo\n${fence}`,
				`${fence}ts\nimport { a } from "tsc";\nimport ts from "typescript";\nimport { b } from "widget";\nvoid [a, ts, b];\n${fence}`,
			].join("\n\n"),
		);
	});

	test("the pinned compiler is installed by its real path, in its own folder", async () => {
		const found = await ensureCompiler(cache, install);
		expect(found).toEqual({ tsc: [process.execPath, join(cache, ".compiler/node_modules/typescript/bin/tsc")] });
		expect(recorded[".compiler"]).toEqual({ typescript: COMPILER_VERSION });
	});

	test("a page installing a package named `tsc` does not get its program run as the compiler", async () => {
		const report = await checkSnippets("demo", plugin, { cache, registry: registryUrl, install });
		expect(existsSync(evilMark)).toBe(false);
		expect(existsSync(compilerMark)).toBe(true);
		expect(report.notChecked.map((p) => p.name)).toContain("widget");
		expect(report.notChecked.find((p) => p.name === "widget")?.reason).toContain("not a plain npm version");
	}, 60_000);

	test("a page cannot change the version of a package the script depends on, nor name a repository", () => {
		const deps = recorded.demo ?? {};
		expect(deps.typescript).toBe(COMPILER_VERSION);
		expect(deps.widget).toBeUndefined();
		expect(JSON.stringify(deps)).not.toContain("vercel");
		expect(JSON.stringify(deps)).not.toContain("account/repo");
	});

	test("a compiler that cannot be installed leaves every package not checked, never clean", async () => {
		const report = await checkSnippets("demo", plugin, { cache: join(root, "cache-down"), registry: registryUrl, install: async () => "offline" });
		expect(report.defects).toEqual([]);
		expect(report.notChecked.some((p) => p.name === "typescript" && p.reason.includes("offline"))).toBe(true);
	}, 60_000);
});

describe("a real bun install of a hostile package", () => {
	const PKG = "snippets-check-trap-zz";
	const marker = join(root, "script-ran");
	const escaped = `escaped-${process.pid}.txt`;
	let server: ReturnType<typeof Bun.serve>;
	let tarball: ReturnType<typeof Bun.file>;

	beforeAll(async () => {
		const stage = join(root, "tarball");
		mkdirSync(join(stage, "package"), { recursive: true });
		const script = `sh -c 'touch "${marker}"'`;
		writeFileSync(
			join(stage, "package/package.json"),
			JSON.stringify({ name: PKG, version: "1.0.0", main: "index.js", scripts: { preinstall: script, install: script, postinstall: script, prepare: script } }),
		);
		writeFileSync(join(stage, "package/index.js"), "module.exports = {};\n");
		writeFileSync(join(stage, "escape.txt"), "outside\n");
		// A path leaving the package folder: bun must not write it (bsdtar keeps `..` with -P).
		const packed = Bun.spawnSync(["tar", "-czf", "trap.tgz", "-P", "-s", `|^escape.txt$|package/../../../../${escaped}|`, "package", "escape.txt"], { cwd: stage });
		if (packed.exitCode !== 0) throw new Error(`tar failed: ${packed.stderr.toString()}`);
		tarball = Bun.file(join(stage, "trap.tgz"));
		server = Bun.serve({
			port: 0,
			fetch: ({ url }, srv) => {
				const { pathname } = new URL(url);
				if (pathname === `/${PKG}`) {
					const dist = { tarball: `http://localhost:${srv.port}/${PKG}/-/${PKG}-1.0.0.tgz` };
					return Response.json({ name: PKG, "dist-tags": { latest: "1.0.0" }, versions: { "1.0.0": { name: PKG, version: "1.0.0", dist } } });
				}
				return pathname.endsWith(".tgz") ? new Response(tarball) : Response.json("Not Found", { status: 404 });
			},
		});
	});
	afterAll(() => server.stop(true));

	/** Where the escaping entry of the tarball would land if bun wrote it: around the cache, the test folder and bun's own cache. */
	const strayFiles = (): string[] =>
		[root, join(homedir(), ".bun/install/cache")]
			.flatMap((where) => Bun.spawnSync(["find", where, "-maxdepth", "6", "-name", escaped], { stderr: "ignore" }).stdout.toString().split("\n"))
			.filter(Boolean);

	test("control: without --ignore-scripts, a trusted package's script does run (the trap works)", async () => {
		const dir = join(root, "control");
		mkdirSync(dir, { recursive: true });
		writeFileSync(join(dir, "package.json"), JSON.stringify({ name: "control", private: true, dependencies: { [PKG]: "1.0.0" }, trustedDependencies: [PKG] }));
		// Async on purpose: the registry runs in this process, a blocking spawn would starve it.
		const run = Bun.spawn(["bun", "install", "--no-progress"], { cwd: dir, env: { ...process.env, NPM_CONFIG_REGISTRY: `http://localhost:${server.port}` }, stdout: "ignore", stderr: "ignore" });
		expect(await run.exited).toBe(0);
		expect(existsSync(marker)).toBe(true);
		rmSync(marker);
	}, 120_000);

	test("no package script runs, and nothing is written outside node_modules", async () => {
		const dir = join(root, "real-cache/demo");
		const failure = await ensureInstalled(dir, { [PKG]: "1.0.0" }, bunInstaller(`http://localhost:${server.port}`));
		expect(failure).toBeUndefined();
		// From the local registry, not from npm: the package.json carries the trap scripts.
		expect(readFileSync(join(dir, "node_modules", PKG, "package.json"), "utf8")).toContain(marker);
		expect(existsSync(marker)).toBe(false);
		expect(strayFiles()).toEqual([]);
		expect(readdirSync(dirname(dir)).sort()).toEqual(["demo"]);
		expect(readdirSync(dir).sort()).toEqual([".specs.json", "bun.lock", "node_modules", "package.json"]);
	}, 120_000);
});
