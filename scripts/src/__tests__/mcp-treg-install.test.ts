/**
 * Tests for installing treg: key given, key empty, existing entry, key prompt
 */
import { describe, expect, test } from "bun:test";
import {
	findExistingOptional,
	installMcpServers,
	loadMcpCatalog,
} from "../services/mcp-installer";
import { getPromptableKeys } from "../services/mcp-key-prompt";
import { fakeExec, mockCatalog, noKey, withKey } from "./mcp-test-fixtures";

describe("installMcpServers with treg", () => {
	test("key given: add-json receives the header with the variable reference", async () => {
		const catalog = await loadMcpCatalog();
		const { exec, calls } = fakeExec();
		const result = await installMcpServers(["treg"], catalog, exec, withKey);
		expect(result.success).toEqual(["treg"]);
		const add = calls.find((c) => c[1] === "add-json");
		expect(add?.slice(0, 4)).toEqual(["mcp", "add-json", "--scope=user", "treg"]);
		expect(JSON.parse(add?.[4] ?? "{}")).toEqual({
			type: "http",
			url: "https://treg.to/mcp/",
			headers: { Authorization: "Bearer ${TREG_TOKEN}" },
		});
	});

	test("key empty: add-json receives no headers", async () => {
		const catalog = await loadMcpCatalog();
		const { exec, calls } = fakeExec();
		await installMcpServers(["treg"], catalog, exec, noKey);
		const add = calls.find((c) => c[1] === "add-json");
		expect(JSON.parse(add?.[4] ?? "{}")).toEqual({
			type: "http",
			url: "https://treg.to/mcp/",
		});
	});

	test("re-run on an existing entry leaves it untouched", async () => {
		const catalog = await loadMcpCatalog();
		const { exec, calls } = fakeExec(["treg"]);
		const result = await installMcpServers(["treg"], catalog, exec, noKey);
		expect(result.kept).toEqual(["treg"]);
		expect(result.success).toEqual([]);
		expect(result.failed).toEqual([]);
		expect(calls.some((c) => c[1] === "add-json" || c[1] === "remove")).toBe(false);
	});
});

describe("findExistingOptional", () => {
	test("returns only existing optional-key servers", async () => {
		const catalog = await loadMcpCatalog();
		const { exec } = fakeExec(["treg", "memory"]);
		expect(await findExistingOptional(["treg", "memory"], catalog, exec)).toEqual(["treg"]);
	});

	test("returns nothing when treg is not configured yet", async () => {
		const catalog = await loadMcpCatalog();
		const { exec } = fakeExec();
		expect(await findExistingOptional(["treg"], catalog, exec)).toEqual([]);
	});
});

describe("getPromptableKeys", () => {
	test("treg token is offered when missing, marked optional", async () => {
		const catalog = await loadMcpCatalog();
		const keys = getPromptableKeys(["treg"], catalog, noKey);
		expect(keys.map((k) => k.config.apiKeyEnv)).toEqual(["TREG_TOKEN"]);
		expect(keys[0]?.optional).toBe(true);
	});

	test("treg token is not asked again when already present", async () => {
		const catalog = await loadMcpCatalog();
		expect(getPromptableKeys(["treg"], catalog, withKey)).toEqual([]);
	});

	test("required keys stay required, no-key servers are not asked", () => {
		const keys = getPromptableKeys(["key-server", "no-key-server"], mockCatalog, noKey);
		expect(keys.map((k) => [k.config.apiKeyEnv, k.optional])).toEqual([
			["TEST_API_KEY", false],
		]);
	});
});
