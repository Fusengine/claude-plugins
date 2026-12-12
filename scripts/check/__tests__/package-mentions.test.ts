/**
 * Tests for the npm package names read from Markdown code: install commands,
 * MCP server commands and package.json blocks.
 */
import { describe, expect, test } from "bun:test";
import { codeFragments } from "../lib/markdown";
import { packageMentions } from "../lib/package-mentions";

/** Names found in one inline command. */
const names = (command: string) => packageMentions(`\`${command}\``).map((m) => m.name);
const fence = (body: string, lang = "bash") => `# T\n\n\`\`\`${lang}\n${body}\n\`\`\`\n`;

describe("codeFragments", () => {
	test("returns fenced blocks and inline spans with their line", () => {
		expect(codeFragments("a `b`\n```sh\nc\nd\n```\n`e`")).toEqual([
			{ text: "b", line: 1 },
			{ text: "c\nd", line: 3 },
			{ text: "e", line: 6 },
		]);
	});
});

describe("install commands", () => {
	test.each([
		["npm install react react-dom", ["react", "react-dom"]],
		["npm i -D 'vite@^8' @types/node@26", ["vite", "@types/node"]],
		["pnpm add --filter web zod", ["zod"]],
		["yarn add less --dev", ["less"]],
		["bun add -d tsx && bun run build", ["tsx"]],
		["npx -y prisma@7 mcp", ["prisma"]],
		["bunx --bun shadcn@latest add button", ["shadcn"]],
		["pnpm dlx jsr publish", ["jsr"]],
		["npx -p typescript tsc --init", ["typescript"]],
		["npm create hono@latest my-app", ["create-hono"]],
		["npm init @scoped/app", ["@scoped/create-app"]],
		["npm install ts6@npm:typescript@6", ["typescript"]],
		["claude mcp add x -- npx -y mcp-remote https://a.b", ["mcp-remote"]],
		['npm install prisma@">=3.15.0 <6.14.0" --save-dev', ["prisma"]],
	])("%s", (command, expected) => {
		expect(names(command)).toEqual(expected);
	});

	test.each([
		"npm install", "npm run build", "pnpm exec vitest", "npm init -y", "bun install --frozen-lockfile",
		"npm install <package>", "npm i your-package", "npx $CMD", "bun add ./local", "npm i github:a/b", "npm i a.tgz", "bun add @myorg/ui",
		"npm add db@./generated/prisma",
	])("nothing in: %s", (command) => {
		expect(names(command)).toEqual([]);
	});

	test("follows continued lines and stops at comments", () => {
		const found = packageMentions(fence("npm i -D vitest \\\n  jsdom # needs foo\nnpx knip"));
		expect(found.map((m) => `${m.name}:${m.line}`)).toEqual(["vitest:4", "jsdom:5", "knip:6"]);
	});
	test("ignores prose", () => {
		expect(packageMentions("Run npm install react first.")).toEqual([]);
	});
	test("skips a command the text warns against", () => {
		const text = "An alias: do not `npm i @corp/alias`.\nNever run `npx bad`, use `npx good`.";
		expect(packageMentions(text)).toEqual([{ name: "good", line: 2 }]);
	});
	test("keeps the pinned range", () => {
		expect(packageMentions("`npm i prisma@7.4`")[0]).toEqual({ name: "prisma", range: "7.4", line: 1 });
	});
});

describe("JSON blocks", () => {
	test("reads dependency maps, skips workspace names and local links", () => {
		const body = [
			"{", '  "name": "@corp/web",', '  "private": true,', '  "scripts": { "postinstall": "bunx prisma generate" },',
			'  "dependencies": {', '    "next": "^16.5.0",', '    "@corp/db": "workspace:*",', '    "ui": "file:../ui"', "  },",
			'  "devDependencies": { "ts6": "npm:typescript@^6", "@corp/web": "1.0.0" }', "}",
		].join("\n");
		const found = packageMentions(fence(body, "json"));
		expect(found.map((m) => `${m.name}@${m.range ?? ""}:${m.line}`)).toEqual(["prisma@:7", "next@^16.5.0:9", "typescript@^6:13"]);
	});
	test("reads the package of an MCP server command", () => {
		const body = '"db": {\n  "command": "npx",\n  "args": ["-y", "@corp/mcp@1", "--port", "80"]\n}';
		expect(packageMentions(fence(body, "json"))).toEqual([{ name: "@corp/mcp", range: "1", line: 6 }]);
	});
});
