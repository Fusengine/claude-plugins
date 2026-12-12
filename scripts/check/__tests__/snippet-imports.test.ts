/**
 * Tests of the imports borrowed by excerpts: which names are known, which are left out.
 */
import { describe, expect, test } from "bun:test";
import type { Snippet } from "../interfaces/snippet-check";
import { knownImports } from "../lib/snippet-imports";

const snippet = (line: number, code: string): Snippet => ({ page: "s/a.md", line, lang: "ts", code });

describe("knownImports", () => {
	test("a name an example declares itself is not borrowed, two packages keep the first", () => {
		const known = knownImports([
			snippet(3, 'import { useStore } from "zustand";\nimport { form } from "pkg-a";'),
			snippet(9, "const useStore = create();"),
			snippet(12, 'import { form } from "pkg-b";'),
		]);
		expect([...known.all.keys()]).toEqual(["form"]);
		expect(known.all.get("form")).toBe('import { form } from "pkg-a";');
	});
	test.each([
		"const { User } = x;",
		"const { a: User = 1, ...rest } = x;",
		"const [first, User] = x;",
		"interface User { id: string }",
		"type User<T> = { id: T };",
		"enum User { A }",
		'import { User } from "@/lib/user";',
	])("`%s` keeps User from being borrowed", (code) => {
		expect(knownImports([snippet(3, 'import { type User } from "pkg";'), snippet(9, code)]).all.has("User")).toBe(false);
	});
	test.each(["const { User: other } = x;", 'import type { User } from "pkg";'])("`%s` does not declare User", (code) => {
		expect(knownImports([snippet(3, 'import { type User } from "pkg";'), snippet(9, code)]).all.has("User")).toBe(true);
	});
});
