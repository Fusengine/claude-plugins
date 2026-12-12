/**
 * The TypeScript compiler of the snippets check. It is never taken from what a page
 * installs (`npm install tsc` puts a program of that name in `node_modules/.bin`): it is
 * the `typescript` package at a version fixed here, installed alone in its own folder,
 * and run by the real path of its file, never through a `.bin` link.
 */
import { existsSync } from "node:fs";
import { join, resolve } from "node:path";
import type { CompilerPath, Installer } from "../interfaces/snippet-check";
import { ensureInstalled } from "./snippet-install";

/** Version of the compiler, fixed by this script. A page cannot change it. */
export const COMPILER_VERSION = "7.0.2";

/**
 * Install the pinned compiler (once) and give the command that runs it.
 *
 * @param cache - Cache folder
 * @param install - Runs the install
 */
export async function ensureCompiler(cache: string, install: Installer): Promise<CompilerPath> {
	const dir = join(resolve(cache), ".compiler");
	const failure = await ensureInstalled(dir, { typescript: COMPILER_VERSION }, install);
	if (failure) return { error: failure };
	const file = join(dir, "node_modules/typescript/bin/tsc");
	return existsSync(file) ? { tsc: [process.execPath, file] } : { error: `${file} is missing` };
}
