/**
 * Ask the npm registry about a package. Read-only GET requests, no key.
 * Endpoints: `/<package>/latest` (npm REGISTRY-API.md) and `/-/org/<scope>/package`
 * (used by the npm CLI, libnpmaccess).
 */
import type { PackageStatus } from "../interfaces/package-check";

const TIMEOUT_MS = 15_000;

/** GET a JSON document; `undefined` on 404, throws on any other failure. */
async function getJson(url: string): Promise<Record<string, unknown> | undefined> {
	const response = await fetch(url, { signal: AbortSignal.timeout(TIMEOUT_MS) });
	if (response.status === 404) return undefined;
	if (!response.ok) throw new Error(`HTTP ${response.status}`);
	return (await response.json()) as Record<string, unknown>;
}

/**
 * Look a package up. A scoped name that is not found counts as private when its
 * scope exists without any public package. Any failure gives "unchecked".
 *
 * @param name - Package name
 * @param registry - Registry base URL
 */
export async function lookupPackage(name: string, registry: string): Promise<PackageStatus> {
	try {
		const manifest = await getJson(`${registry}/${name.replace("/", "%2f")}/latest`);
		if (manifest) return { state: "found", latest: String(manifest.version) };
		const scope = /^@([^/]+)\//.exec(name)?.[1];
		if (!scope) return { state: "missing" };
		const packages = await getJson(`${registry}/-/org/${scope}/package`);
		const isPrivate = packages && !Object.keys(packages).some((key) => key.startsWith(`@${scope}/`));
		return { state: isPrivate ? "private" : "missing" };
	} catch (error) {
		return { state: "unchecked", reason: (error as Error).message };
	}
}

/**
 * True when a range pins a major below the latest one (`7`, `^7.1`, `~7.1.0`).
 * Tags and open ranges (`>=16`) pin nothing.
 *
 * @param range - Range written next to the name
 * @param latest - Latest version on the registry
 */
export function olderMajor(range: string | undefined, latest: string): boolean {
	const major = /^[\^~=v]*(\d+)(?:[.\s-]|$)/.exec(range ?? "")?.[1];
	return major !== undefined && Number(major) < Number.parseInt(latest, 10);
}
