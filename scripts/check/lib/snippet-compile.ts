/**
 * Run the TypeScript compiler on the project of examples.
 */
import { existsSync, writeFileSync } from "node:fs";
import { join } from "node:path";

/** Type packages the examples may rely on, taken when installed. */
const TYPE_PACKAGES = ["node", "react", "react-dom"];
/** A message about the configuration or the global types: the compiler stopped before the examples. */
const SETUP_ERROR = /^(?:tsconfig\.json\(\d+,\d+\): )?error TS\d+: .*$/m;

/**
 * Compile a project without emitting anything. The compiler checks no type at all while
 * one file does not parse: find those files with `--noCheck` (parse errors only) first.
 *
 * @param tsc - Compiler command
 * @param project - Folder of the examples, below the folder holding `node_modules`
 * @param modules - Folder holding `node_modules`
 * @param flags - Extra compiler options
 * @returns The compiler messages
 * @throws Error when the compiler fails without judging the examples
 */
export async function compile(tsc: string[], project: string, modules: string, flags: string[] = []): Promise<string> {
	const types = TYPE_PACKAGES.filter((name) => existsSync(join(modules, "node_modules/@types", name)));
	const options = {
		target: "ES2023",
		module: "ESNext",
		moduleResolution: "Bundler",
		jsx: "react-jsx",
		strict: true,
		noEmit: true,
		skipLibCheck: true,
		esModuleInterop: true,
		resolveJsonModule: true,
		allowJs: true,
		checkJs: true,
		allowImportingTsExtensions: true,
		types,
	};
	writeFileSync(join(project, "tsconfig.json"), JSON.stringify({ compilerOptions: options, include: ["**/*.ts", "**/*.tsx", "**/*.js", "**/*.jsx"] }));
	const run = Bun.spawn([...tsc, "-p", project, "--pretty", "false", ...flags], { cwd: project, stdout: "pipe", stderr: "pipe" });
	const [out, error, code] = await Promise.all([new Response(run.stdout).text(), new Response(run.stderr).text(), run.exited]);
	const setup = SETUP_ERROR.exec(out)?.[0];
	if (setup) throw new Error(setup);
	if (code !== 0 && !/error TS\d+/.test(out)) throw new Error((error || out).trim().slice(0, 300) || `compiler exited with ${code}`);
	return out;
}
