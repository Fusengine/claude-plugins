/**
 * Native plugin detection service
 * @description SRP: find the marketplace plugin dirs whose hooks Claude Code already
 * runs natively (installed + enabled), so the loader does not run them a second time.
 * Any unreadable or unexpected input means "not native": the hook then still runs.
 */
import { existsSync, readdirSync, readFileSync } from "node:fs";
import { basename, dirname, join } from "node:path";
import type { NativePluginOptions } from "../interfaces/hooks";

/** Read a JSON object file; undefined on any failure. */
function readJsonObject(path: string): Record<string, unknown> | undefined {
	try {
		if (!existsSync(path)) return undefined;
		const data: unknown = JSON.parse(readFileSync(path, "utf8"));
		return data && typeof data === "object" && !Array.isArray(data)
			? (data as Record<string, unknown>)
			: undefined;
	} catch {
		return undefined;
	}
}

/** OS-specific managed settings file (highest precedence). */
function managedSettingsPath(): string {
	if (process.platform === "darwin") return "/Library/Application Support/ClaudeCode/managed-settings.json";
	if (process.platform === "win32") return "C:\\Program Files\\ClaudeCode\\managed-settings.json";
	return "/etc/claude-code/managed-settings.json";
}

/**
 * Effective enabledPlugins: per-key merge, lowest to highest precedence
 * user < project < project local < managed (Claude Code settings precedence).
 */
function readEnabledPlugins(configDir: string, cwd: string): Record<string, unknown> {
	const files = [
		join(configDir, "settings.json"),
		join(cwd, ".claude/settings.json"),
		join(cwd, ".claude/settings.local.json"),
		managedSettingsPath(),
	];
	const merged: Record<string, unknown> = {};
	for (const file of files) {
		const enabled = readJsonObject(file)?.enabledPlugins;
		if (enabled && typeof enabled === "object" && !Array.isArray(enabled)) {
			Object.assign(merged, enabled);
		}
	}
	return merged;
}

/** Plugin ids with an install entry, files on disk, that applies to this project. */
function readInstalledIds(configDir: string, cwd: string): Set<string> {
	const ids = new Set<string>();
	const plugins = readJsonObject(join(configDir, "plugins/installed_plugins.json"))?.plugins;
	if (!plugins || typeof plugins !== "object") return ids;
	for (const [id, entries] of Object.entries(plugins as Record<string, unknown>)) {
		if (!Array.isArray(entries)) continue;
		const applies = entries.some((entry: unknown) => {
			if (!entry || typeof entry !== "object") return false;
			const { projectPath, installPath } = entry as { projectPath?: unknown; installPath?: unknown };
			// Listed is not enough: with its files gone Claude Code loads nothing (cf. hasInstallFiles).
			if (typeof installPath !== "string" || !existsSync(installPath)) return false;
			return typeof projectPath !== "string" || projectPath === cwd;
		});
		if (applies) ids.add(id);
	}
	return ids;
}

/**
 * Project root for project/local settings: CLAUDE_PROJECT_DIR stays at the session
 * start dir, while the hook payload cwd follows Claude's `cd`.
 */
export function resolveProjectDir(
	payloadCwd: string | undefined,
	env: NodeJS.ProcessEnv = process.env,
): string {
	return env.CLAUDE_PROJECT_DIR || payloadCwd || process.cwd();
}

/**
 * Dir names under pluginsDir whose plugin id (`<plugin.json name>@<marketplace>`)
 * is enabled in the effective settings AND installed: Claude Code runs their hooks.
 * Not read: `--settings` and MDM-only overrides. A plugin disabled there is off by the
 * user's own choice, so the loader skipping it is accepted.
 */
export function getNativePluginDirs(options: NativePluginOptions): Set<string> {
	const { pluginsDir, configDir, cwd } = options;
	const native = new Set<string>();
	const installed = readInstalledIds(configDir, cwd);
	if (installed.size === 0) return native;
	const enabled = readEnabledPlugins(configDir, cwd);
	const marketplace = basename(dirname(pluginsDir));

	for (const dir of listDirs(pluginsDir)) {
		const manifest = readJsonObject(join(pluginsDir, dir, ".claude-plugin/plugin.json"));
		const name = manifest?.name;
		if (typeof name !== "string" || !name) continue;
		const id = `${name}@${marketplace}`;
		if (enabled[id] === true && installed.has(id)) native.add(dir);
	}
	return native;
}

function listDirs(pluginsDir: string): string[] {
	try {
		return readdirSync(pluginsDir);
	} catch {
		return [];
	}
}
