/**
 * MCP API Key Prompt Service
 * Single Responsibility: Prompt for missing API keys needed by selected MCP servers
 */
import * as p from "@clack/prompts";
import type { KeyChecker, McpCatalog, McpServerConfig } from "../interfaces/mcp";
import { loadEnvFile, saveEnvFile } from "./env-file";
import { hasApiKey } from "./mcp-defaults";

/** A key worth prompting for; `optional` = Enter skips it (browser sign-in instead). */
export interface PromptableKey {
	config: McpServerConfig;
	optional: boolean;
}

/** Keys still missing for the selected servers, required ones and optional ones. */
export function getPromptableKeys(
	selected: string[],
	catalog: McpCatalog,
	hasKey: KeyChecker = hasApiKey,
): PromptableKey[] {
	return selected
		.map((name) => catalog.mcpServers[name])
		.filter((c): c is McpServerConfig => !!c)
		.filter((c) => (c.requiresApiKey || c.optionalApiKey) && c.apiKeyEnv)
		.filter((c) => !hasKey(c.apiKeyEnv as string))
		.map((config) => ({ config, optional: !config.requiresApiKey }));
}

/** Prompt for missing API keys needed by selected MCP servers */
export async function promptMissingKeys(
	selected: string[],
	catalog: McpCatalog,
): Promise<void> {
	const missing = getPromptableKeys(selected, catalog);
	if (missing.length === 0) return;

	p.note(
		missing
			.map(({ config, optional }) => `  ${config.apiKeyEnv}${optional ? " (optional)" : ""}`)
			.join("\n"),
		`${missing.length} API key(s) requested`,
	);

	const env = loadEnvFile();
	let hasChanges = false;

	for (const { config, optional } of missing) {
		const name = config.apiKeyEnv as string;
		const hint = config.apiKeyUrl ?? config._description;
		const value = optional
			? await p.password({
					message: `${name} - optional, Enter to skip (${hint})`,
				})
			: await p.text({ message: name, placeholder: hint });

		if (p.isCancel(value)) break;
		if (value?.trim()) {
			env[name] = value.trim();
			process.env[name] = value.trim();
			hasChanges = true;
		}
	}

	if (hasChanges) saveEnvFile(env);
}
