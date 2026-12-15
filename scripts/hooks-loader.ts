#!/usr/bin/env bun
/**
 * hooks-loader.ts - Hook dispatcher entry point
 * Delegates to services for scanning and execution
 */
import { join } from "node:path";
import type { HookInput } from "./src/interfaces/hooks";
import { getManagedDepsTargets } from "./src/services/deps-targets";
import { ensureDeps } from "./src/services/ensure-deps";
import { executeHooks } from "./src/services/hook-executor";
import { getNativePluginDirs, resolveProjectDir } from "./src/services/native-plugins";
import { extractHooks, scanPlugins } from "./src/services/plugin-scanner";

const HOME = process.env.HOME || process.env.USERPROFILE || "";
const PLUGINS_DIR = join(
	HOME,
	".claude/plugins/marketplaces/fusengine-plugins/plugins",
);

async function main(): Promise<void> {
	const hookType = process.argv[2];
	if (!hookType) process.exit(0);

	// Self-heal FIRST: a marketplace re-checkout wipes gitignored node_modules
	// (scripts/, plugins/ shared harness, plugins/core-guards/statusline).
	// Every import above is builtins/relative-source-only (verified: hook-executor
	// and plugin-scanner pull zero third-party packages), so this is safe to run
	// before any hook-scanning logic — no third-party import can crash first.
	// The version-driven repair (installed harness vs bun.lock) is staged and
	// switched atomically (symlink exchange, hooks.json path unchanged),
	// so no reader sees a missing file. It runs on SessionStart only (start, resume,
	// clear, compact); every other event keeps the marker-only check.
	await ensureDeps(getManagedDepsTargets(import.meta.dir, PLUGINS_DIR), undefined, {
		checkVersion: hookType === "SessionStart",
	});

	// Read input (may be empty for SessionStart, Stop, etc.)
	const rawInput = await Bun.stdin.text();

	// Parse input or use empty object
	let input: HookInput = {};
	if (rawInput.trim()) {
		try {
			input = JSON.parse(rawInput);
		} catch {
			// Continue with empty input
		}
	}

	const toolName = input.tool_name ?? "";
	const notifType = input.type ?? input.notification_type ?? "";
	const agentType = input.agent_type ?? "";

	// DEBUG: Log SubagentStart payload
	if (hookType === "SubagentStart" || hookType === "SubagentStop") {
		const { mkdirSync, appendFileSync } = await import("node:fs");
		const debugDir = join(HOME, ".claude/fusengine-cache");
		mkdirSync(debugDir, { recursive: true });
		appendFileSync(join(debugDir, "subagent-debug.log"),
			`${new Date().toISOString()} ${hookType} agent_type="${agentType}" raw=${JSON.stringify(input)}\n`);
	}

	// Scan plugins
	// Skip plugins Claude Code already runs natively (installed + enabled):
	// running them here too would execute every hook twice.
	const native = getNativePluginDirs({
		pluginsDir: PLUGINS_DIR,
		configDir: process.env.CLAUDE_CONFIG_DIR || join(HOME, ".claude"),
		cwd: resolveProjectDir(input.cwd),
	});
	const plugins = scanPlugins({ pluginsDir: PLUGINS_DIR }).filter(
		(plugin) => !native.has(plugin.name),
	);

	// Extract matching hooks
	const hooks = extractHooks(plugins, hookType, toolName, notifType, agentType);

	// No matching hooks → exit early
	if (hooks.length === 0) process.exit(0);

	// Execute hooks (pass rawInput or empty JSON)
	const result = await executeHooks(hooks, rawInput || "{}");

	// Handle blocking
	if (result.blocked) {
		console.error(result.stderr);
		process.exit(2);
	}

	// Inject stderr as systemMessage for user-visible feedback
	if (result.output && result.stderr) {
		try {
			const json = JSON.parse(result.output);
			json.systemMessage = `\n${result.stderr}`;
			console.log(JSON.stringify(json));
		} catch {
			console.log(result.output);
		}
	} else if (result.output) {
		console.log(result.output);
	} else if (result.stderr) {
		console.log(JSON.stringify({ systemMessage: `\n${result.stderr}` }));
	}
}

main().catch(() => process.exit(0));
