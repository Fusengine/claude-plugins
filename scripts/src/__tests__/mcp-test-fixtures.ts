/**
 * Test fixtures for MCP tests
 */
import type { McpCatalog, McpExec } from "../interfaces/mcp";

/** Placeholder only: never a real-looking token. */
export const FAKE_VALUE = "placeholder-value";
/** Key checkers: no key anywhere / key present. */
export const noKey = () => false;
export const withKey = () => true;

/** Fake CLI runner: records every call, `existing` answers `mcp get`. */
export function fakeExec(existing: string[] = []): { exec: McpExec; calls: string[][] } {
	const calls: string[][] = [];
	const exec: McpExec = async (args) => {
		calls.push(args);
		if (args[1] === "get") return existing.includes(args[2] ?? "");
		return true;
	};
	return { exec, calls };
}

/** Mock MCP catalog for testing */
export const mockCatalog: McpCatalog = {
	mcpServers: {
		"no-key-server": {
			_description: "Server without API key requirement",
			command: "npx",
			args: ["-y", "test-server"],
			type: "stdio",
			requiresApiKey: false,
		},
		"key-server": {
			_description: "Server with API key requirement",
			command: "npx",
			args: ["-y", "key-server"],
			type: "stdio",
			requiresApiKey: true,
			apiKeyEnv: "TEST_API_KEY",
			apiKeyUrl: "https://example.com/api-keys",
		},
		_comment: {
			_description: "Should be ignored",
			type: "stdio",
			requiresApiKey: false,
		},
	},
};
