/**
 * MCP Installer Service
 * Single Responsibility: Install MCP servers to global scope
 */
import { join } from "node:path";
import { $ } from "bun";
import type {
	KeyChecker,
	McpCatalog,
	McpExec,
	McpInstallResult,
	McpServerConfig,
} from "../interfaces/mcp";
import { hasApiKey } from "./mcp-defaults";

const MCP_JSON_PATH = join(import.meta.dir, "../../mcp/mcp.json");

/** Load MCP catalog from mcp.json */
export async function loadMcpCatalog(): Promise<McpCatalog> {
	const file = Bun.file(MCP_JSON_PATH);
	return await file.json();
}

/** Default runner: executes the real `claude` CLI, true when it exits 0. */
const claudeCli: McpExec = async (args) => {
	try {
		await $`claude ${args}`.quiet();
		return true;
	} catch {
		return false;
	}
};

/** Install a single MCP server to global scope */
export async function installMcpServer(
	name: string,
	config: McpServerConfig,
	exec: McpExec = claudeCli,
	hasKey: KeyChecker = hasApiKey,
): Promise<boolean> {
	const configJson = JSON.stringify(buildClaudeConfig(config, hasKey));
	return exec(["mcp", "add-json", "--scope=user", name, configJson]);
}

/** Replace environment variables in string */
function expandEnvVars(value: string): string {
	const home = process.env.HOME || process.env.USERPROFILE || "";
	return value.replace(/\$\{HOME\}/g, home).replace(/\$HOME/g, home);
}

/** Recursively expand env vars in config */
function expandConfigVars(obj: unknown): unknown {
	if (typeof obj === "string") return expandEnvVars(obj);
	if (Array.isArray(obj)) return obj.map(expandConfigVars);
	if (obj && typeof obj === "object") {
		const result: Record<string, unknown> = {};
		for (const [k, v] of Object.entries(obj)) {
			result[k] = expandConfigVars(v);
		}
		return result;
	}
	return obj;
}

/**
 * Build Claude-compatible config (remove custom fields, expand vars).
 * An optional-key server gets `Authorization: Bearer ${VAR}` only when the key
 * exists: an empty bearer must never be sent, it would block browser sign-in.
 * The header references the variable, never its value.
 */
export function buildClaudeConfig(
	config: McpServerConfig,
	hasKey: KeyChecker = hasApiKey,
): Record<string, unknown> {
	const {
		_description,
		requiresApiKey: _requiresApiKey,
		apiKeyEnv: _apiKeyEnv,
		apiKeyUrl: _apiKeyUrl,
		default: _default,
		optionalApiKey: _optionalApiKey,
		requiresLogin: _requiresLogin,
		...claudeConfig
	} = config;
	const built = expandConfigVars(claudeConfig) as Record<string, unknown>;
	if (config.optionalApiKey && config.apiKeyEnv && hasKey(config.apiKeyEnv)) {
		built.headers = {
			...(built.headers as Record<string, string> | undefined),
			Authorization: `Bearer \${${config.apiKeyEnv}}`,
		};
	}
	return built;
}

/**
 * `claude mcp login` commands to finish setup, for freshly installed servers
 * that use a browser sign-in. None when a token is configured for them.
 */
export function getLoginCommands(
	installed: string[],
	catalog: McpCatalog,
	hasKey: KeyChecker = hasApiKey,
): string[] {
	return installed
		.filter((name) => {
			const config = catalog.mcpServers[name];
			if (!config?.requiresLogin) return false;
			return !(config.optionalApiKey && config.apiKeyEnv && hasKey(config.apiKeyEnv));
		})
		.map((name) => `claude mcp login ${name}`);
}

/** Optional-key servers among `names` that already exist (they are kept as is). */
export async function findExistingOptional(
	names: string[],
	catalog: McpCatalog,
	exec: McpExec = claudeCli,
): Promise<string[]> {
	const existing: string[] = [];
	for (const name of names) {
		if (catalog.mcpServers[name]?.optionalApiKey && (await exec(["mcp", "get", name]))) {
			existing.push(name);
		}
	}
	return existing;
}

/**
 * Install multiple MCP servers with progress.
 * An optional-key server that already exists is kept as is: re-adding it
 * could break a working browser sign-in.
 */
export async function installMcpServers(
	names: string[],
	catalog: McpCatalog,
	exec: McpExec = claudeCli,
	hasKey: KeyChecker = hasApiKey,
): Promise<McpInstallResult> {
	const result: McpInstallResult = { success: [], failed: [], kept: [] };

	for (const name of names) {
		const config = catalog.mcpServers[name];
		if (!config) continue;

		if ((await findExistingOptional([name], catalog, exec)).length > 0) {
			result.kept.push(name);
			continue;
		}

		const ok = await installMcpServer(name, config, exec, hasKey);
		(ok ? result.success : result.failed).push(name);
	}

	return result;
}

export { buildMcpOptions, getDefaultSelections, hasApiKey } from "./mcp-defaults";
