/**
 * Install the packages the examples import, once, in a cache folder outside the
 * repository. The folder is reused while the wanted packages do not change.
 */
import { existsSync, mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import type { Installer } from "../interfaces/snippet-check";

const SPECS = ".specs.json";
const ERROR_LINES = 3;

/**
 * Install with Bun, without running any package script.
 *
 * @param dir - Folder holding the package.json
 */
export const bunInstall: Installer = async (dir) => {
	const run = Bun.spawn(["bun", "install", "--ignore-scripts", "--no-progress"], { cwd: dir, stdout: "pipe", stderr: "pipe" });
	const [out, error, code] = await Promise.all([new Response(run.stdout).text(), new Response(run.stderr).text(), run.exited]);
	if (code === 0) return undefined;
	return (error || out).trim().split("\n").slice(-ERROR_LINES).join(" ").slice(0, 300);
};

/**
 * Packages installed by the last successful run in a folder.
 *
 * @param dir - Cache folder of the plugin
 */
export function installedBefore(dir: string): Record<string, string> {
	try {
		return JSON.parse(readFileSync(join(dir, SPECS), "utf8")) as Record<string, string>;
	} catch {
		return {};
	}
}

/** Text of a package list, whatever the order the registry answered in. */
function listKey(specs: Record<string, string>): string {
	return JSON.stringify(Object.entries(specs).sort(([a], [b]) => (a < b ? -1 : 1)));
}

/**
 * Make `node_modules` match the wanted packages: nothing runs when the last install
 * was for the same list.
 *
 * @param dir - Cache folder of the plugin
 * @param wanted - Package name to version range
 * @param install - Runs the install
 * @returns The install error, or undefined
 */
export async function ensureInstalled(dir: string, wanted: Record<string, string>, install: Installer): Promise<string | undefined> {
	if (listKey(installedBefore(dir)) === listKey(wanted) && existsSync(join(dir, "node_modules"))) return undefined;
	mkdirSync(dir, { recursive: true });
	writeFileSync(join(dir, "package.json"), JSON.stringify({ name: "snippets-check", private: true, type: "module", dependencies: wanted }, null, "\t"));
	const error = await install(dir);
	if (!error) writeFileSync(join(dir, SPECS), JSON.stringify(wanted));
	return error;
}

/**
 * Versions found in `node_modules`.
 *
 * @param dir - Cache folder of the plugin
 * @param names - Package names
 */
export function versionsOf(dir: string, names: string[]): Record<string, string> {
	const versions: Record<string, string> = {};
	for (const name of names) {
		try {
			versions[name] = String((JSON.parse(readFileSync(join(dir, "node_modules", name, "package.json"), "utf8")) as { version?: string }).version);
		} catch {
			// Not installed: no version to show.
		}
	}
	return versions;
}
