/**
 * Tests for native-plugins service: which plugin dirs Claude Code already runs natively.
 */
import { afterEach, beforeEach, describe, expect, test } from "bun:test";
import { mkdirSync, mkdtempSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { getNativePluginDirs, resolveProjectDir } from "../services/native-plugins";

const MARKET = "fusengine-plugins";
let root: string;
let configDir: string;
let cwd: string;
let pluginsDir: string;
let installDir: string;

function writeJson(path: string, data: unknown): void {
	mkdirSync(join(path, ".."), { recursive: true });
	writeFileSync(path, typeof data === "string" ? data : JSON.stringify(data));
}

/** Create plugins/<dir> whose plugin.json name is `name`. */
function addPlugin(dir: string, name: string): void {
	writeJson(join(pluginsDir, dir, ".claude-plugin/plugin.json"), { name });
}

function installed(ids: string[], extra: Record<string, unknown> = {}): void {
	const plugins: Record<string, unknown[]> = {};
	for (const id of ids) plugins[id] = [{ scope: "user", installPath: installDir, ...extra }];
	writeJson(join(configDir, "plugins/installed_plugins.json"), { version: 2, plugins });
}

function run(): Set<string> {
	return getNativePluginDirs({ pluginsDir, configDir, cwd });
}

beforeEach(() => {
	root = mkdtempSync(join(tmpdir(), "native-plugins-"));
	configDir = join(root, "config");
	cwd = join(root, "project");
	pluginsDir = join(root, "marketplaces", MARKET, "plugins");
	mkdirSync(cwd, { recursive: true });
	mkdirSync(pluginsDir, { recursive: true });
	installDir = join(root, "cache", "fuse-react");
	mkdirSync(installDir, { recursive: true });
	addPlugin("react-expert", "fuse-react");
});

afterEach(() => rmSync(root, { recursive: true, force: true }));

describe("getNativePluginDirs", () => {
	test("skips a plugin enabled in user settings and installed", () => {
		writeJson(join(configDir, "settings.json"), { enabledPlugins: { [`fuse-react@${MARKET}`]: true } });
		installed([`fuse-react@${MARKET}`]);
		expect(run().has("react-expert")).toBe(true);
	});

	test("negative control: installed but disabled -> not skipped", () => {
		writeJson(join(configDir, "settings.json"), { enabledPlugins: { [`fuse-react@${MARKET}`]: false } });
		installed([`fuse-react@${MARKET}`]);
		expect(run().has("react-expert")).toBe(false);
	});

	test("negative control: enabled but not installed -> not skipped", () => {
		writeJson(join(configDir, "settings.json"), { enabledPlugins: { [`fuse-react@${MARKET}`]: true } });
		installed([]);
		expect(run().has("react-expert")).toBe(false);
	});

	test("negative control: install entry whose files are gone -> not skipped", () => {
		writeJson(join(configDir, "settings.json"), { enabledPlugins: { [`fuse-react@${MARKET}`]: true } });
		installed([`fuse-react@${MARKET}`], { installPath: join(root, "missing") });
		expect(run().has("react-expert")).toBe(false);
	});

	test("negative control: installed but absent from enabledPlugins -> not skipped", () => {
		writeJson(join(configDir, "settings.json"), {});
		installed([`fuse-react@${MARKET}`]);
		expect(run().has("react-expert")).toBe(false);
	});

	test("project local overrides project overrides user", () => {
		const id = `fuse-react@${MARKET}`;
		installed([id]);
		writeJson(join(configDir, "settings.json"), { enabledPlugins: { [id]: true } });
		writeJson(join(cwd, ".claude/settings.json"), { enabledPlugins: { [id]: false } });
		expect(run().has("react-expert")).toBe(false);
		writeJson(join(cwd, ".claude/settings.local.json"), { enabledPlugins: { [id]: true } });
		expect(run().has("react-expert")).toBe(true);
	});

	test("project can enable a plugin the user did not list", () => {
		const id = `fuse-react@${MARKET}`;
		installed([id]);
		writeJson(join(cwd, ".claude/settings.json"), { enabledPlugins: { [id]: true } });
		expect(run().has("react-expert")).toBe(true);
	});

	test("unreadable or invalid files fail toward running the hook", () => {
		installed([`fuse-react@${MARKET}`]);
		writeJson(join(configDir, "settings.json"), "{ not json");
		expect(run().size).toBe(0);
	});

	test("missing installed_plugins.json -> nothing skipped", () => {
		writeJson(join(configDir, "settings.json"), { enabledPlugins: { [`fuse-react@${MARKET}`]: true } });
		expect(run().size).toBe(0);
	});

	test("plugin dir without plugin.json name is never skipped", () => {
		mkdirSync(join(pluginsDir, "claude-rules"), { recursive: true });
		writeJson(join(configDir, "settings.json"), { enabledPlugins: { [`fuse-react@${MARKET}`]: true } });
		installed([`fuse-react@${MARKET}`]);
		expect(run().has("claude-rules")).toBe(false);
	});

	test("install recorded for another project is not active here", () => {
		const id = `fuse-react@${MARKET}`;
		writeJson(join(configDir, "settings.json"), { enabledPlugins: { [id]: true } });
		writeJson(join(configDir, "plugins/installed_plugins.json"), {
			version: 2,
			plugins: { [id]: [{ scope: "project", projectPath: "/elsewhere", installPath: installDir }] },
		});
		expect(run().has("react-expert")).toBe(false);
		writeJson(join(configDir, "plugins/installed_plugins.json"), {
			version: 2,
			plugins: { [id]: [{ scope: "project", projectPath: cwd, installPath: installDir }] },
		});
		expect(run().has("react-expert")).toBe(true);
	});

	test("cwd in a subdirectory: CLAUDE_PROJECT_DIR root still sees project settings", () => {
		const id = `fuse-react@${MARKET}`;
		installed([id]);
		writeJson(join(configDir, "settings.json"), { enabledPlugins: { [id]: true } });
		writeJson(join(cwd, ".claude/settings.json"), { enabledPlugins: { [id]: false } });
		const sub = join(cwd, "src/deep");
		mkdirSync(sub, { recursive: true });
		// Payload cwd alone misses the project settings (the bug being guarded).
		expect(getNativePluginDirs({ pluginsDir, configDir, cwd: sub }).has("react-expert")).toBe(true);
		const projectDir = resolveProjectDir(sub, { CLAUDE_PROJECT_DIR: cwd });
		expect(projectDir).toBe(cwd);
		expect(getNativePluginDirs({ pluginsDir, configDir, cwd: projectDir }).has("react-expert")).toBe(false);
	});

	test("resolveProjectDir falls back to payload cwd, then process.cwd()", () => {
		expect(resolveProjectDir("/p", {})).toBe("/p");
		expect(resolveProjectDir(undefined, {})).toBe(process.cwd());
	});

	test("a plugin from another marketplace id is not matched", () => {
		writeJson(join(configDir, "settings.json"), { enabledPlugins: { "fuse-react@other": true } });
		installed(["fuse-react@other"]);
		expect(run().size).toBe(0);
	});
});
