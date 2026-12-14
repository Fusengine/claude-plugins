/**
 * MCP Server interfaces for installer
 */

/** MCP Server configuration from mcp.json */
export interface McpServerConfig {
	_description: string;
	command?: string;
	args?: string[];
	env?: Record<string, string>;
	type: "stdio" | "http";
	url?: string;
	headers?: Record<string, string>;
	requiresApiKey: boolean;
	apiKeyEnv?: string;
	apiKeyUrl?: string;
	default?: boolean;
	/** Token is optional: given, sent as a bearer header; empty, the server falls back to browser sign-in. */
	optionalApiKey?: boolean;
	/** Server offers a browser sign-in finished with `claude mcp login <name>`. */
	requiresLogin?: boolean;
}

/** Runs the `claude` CLI with the given arguments; true when it exits 0. */
export type McpExec = (args: string[]) => Promise<boolean>;

/** Tells whether an API key is available for an environment variable. */
export type KeyChecker = (envVar: string) => boolean;

/** Install outcome per server name. `kept` = already configured, left untouched. */
export interface McpInstallResult {
	success: string[];
	failed: string[];
	kept: string[];
}

/** MCP catalog from mcp.json */
export interface McpCatalog {
	mcpServers: Record<string, McpServerConfig>;
}

/** MCP server with resolved status */
export interface McpServerStatus {
	name: string;
	config: McpServerConfig;
	hasApiKey: boolean;
	isInstalled: boolean;
}

/** Group of MCP servers for display */
export interface McpServerGroup {
	label: string;
	servers: McpServerStatus[];
}

/** Selection option for @clack/prompts */
export interface McpSelectOption {
	value: string;
	label: string;
	hint?: string;
}
