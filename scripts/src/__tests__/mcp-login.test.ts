/**
 * Tests for the treg catalog entry, its bearer header and the browser sign-in hint
 */
import { describe, expect, test } from "bun:test";
import type { McpCatalog } from "../interfaces/mcp";
import { buildMcpOptions, getDefaultSelections } from "../services/mcp-defaults";
import {
	buildClaudeConfig,
	getLoginCommands,
	loadMcpCatalog,
} from "../services/mcp-installer";
import { FAKE_VALUE, mockCatalog, noKey, withKey } from "./mcp-test-fixtures";

describe("treg catalog entry", () => {
	test("is an HTTP server with an optional token, unchecked by default", async () => {
		const { mcpServers } = await loadMcpCatalog();
		const treg = mcpServers.treg;
		expect(treg).toBeDefined();
		expect(treg.type).toBe("http");
		expect(treg.url).toBe("https://treg.to/mcp/");
		expect(treg.requiresApiKey).toBe(false);
		expect(treg.optionalApiKey).toBe(true);
		expect(treg.apiKeyEnv).toBe("TREG_TOKEN");
		expect(treg.default).toBe(false);
		expect(treg.requiresLogin).toBe(true);
		expect(treg.headers).toBeUndefined();
		expect(treg._description).not.toContain("\n");
	});

	test("is offered in the multiselect but never preselected", async () => {
		const catalog = await loadMcpCatalog();
		const option = buildMcpOptions(catalog).find((o) => o.value === "treg");
		expect(option?.label).toBe("treg");
		process.env.TREG_TOKEN = FAKE_VALUE;
		try {
			expect(getDefaultSelections(catalog)).not.toContain("treg");
		} finally {
			delete process.env.TREG_TOKEN;
		}
	});

	test("holds no credential, account or team data", async () => {
		const { mcpServers } = await loadMcpCatalog();
		const raw = JSON.stringify(mcpServers.treg);
		expect(raw).not.toMatch(/Bearer|token=|key=|@|\?/);
	});
});

describe("buildClaudeConfig for treg", () => {
	test("key empty: no header at all, only Claude fields", async () => {
		const { mcpServers } = await loadMcpCatalog();
		expect(buildClaudeConfig(mcpServers.treg, noKey)).toEqual({
			type: "http",
			url: "https://treg.to/mcp/",
		});
	});

	test("key present: bearer header references the variable, never its value", async () => {
		process.env.TREG_TOKEN = FAKE_VALUE;
		try {
			const { mcpServers } = await loadMcpCatalog();
			const built = buildClaudeConfig(mcpServers.treg, withKey);
			expect(built).toEqual({
				type: "http",
				url: "https://treg.to/mcp/",
				headers: { Authorization: "Bearer ${TREG_TOKEN}" },
			});
			expect(JSON.stringify(built)).not.toContain(FAKE_VALUE);
		} finally {
			delete process.env.TREG_TOKEN;
		}
	});
});

describe("getLoginCommands", () => {
	const catalog: McpCatalog = {
		mcpServers: {
			...mockCatalog.mcpServers,
			"login-server": {
				_description: "Needs a browser sign-in",
				type: "http",
				url: "https://example.com/mcp",
				requiresApiKey: false,
				requiresLogin: true,
			},
			"optional-token": {
				_description: "Token or browser sign-in",
				type: "http",
				url: "https://example.com/other",
				requiresApiKey: false,
				optionalApiKey: true,
				apiKeyEnv: "OPTIONAL_TEST_TOKEN",
				requiresLogin: true,
			},
		},
	};

	test("returns a login command only for installed servers that need one", () => {
		expect(
			getLoginCommands(["login-server", "no-key-server"], catalog, noKey),
		).toEqual(["claude mcp login login-server"]);
	});

	test("no hint when no installed server needs a sign-in", () => {
		expect(getLoginCommands(["no-key-server", "key-server"], catalog, noKey)).toEqual([]);
	});

	test("optional-token server: hint when the token is empty, none when given", () => {
		expect(getLoginCommands(["optional-token"], catalog, noKey)).toEqual([
			"claude mcp login optional-token",
		]);
		expect(getLoginCommands(["optional-token"], catalog, withKey)).toEqual([]);
	});

	test("ignores unknown names", () => {
		expect(getLoginCommands(["ghost"], catalog, noKey)).toEqual([]);
	});
});
