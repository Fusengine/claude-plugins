/**
 * MCP Setup Service
 * Single Responsibility: Interactive MCP server configuration
 */
import * as p from "@clack/prompts";
import {
	buildMcpOptions,
	getDefaultSelections,
	findExistingOptional,
	getLoginCommands,
	installMcpServers,
	loadMcpCatalog,
} from "./mcp-installer";
import { promptMissingKeys } from "./mcp-key-prompt";

/**
 * Interactive MCP server configuration.
 * @returns the list of selected MCP server ids (empty if cancelled/skipped).
 */
export async function configureMcpServers(): Promise<string[]> {
	const installMcp = await p.confirm({
		message: "Install MCP servers to global scope?",
		initialValue: true,
	});

	if (p.isCancel(installMcp) || !installMcp) {
		p.log.info("Skipping MCP server installation");
		return [];
	}

	const catalog = await loadMcpCatalog();
	const options = buildMcpOptions(catalog);
	const defaults = getDefaultSelections(catalog);

	const selected = await p.multiselect({
		message: "Select MCP servers to install globally:",
		options: options.map((opt) => ({
			value: opt.value,
			label: opt.label,
			hint: opt.hint,
		})),
		initialValues: defaults,
		required: false,
	});

	if (p.isCancel(selected) || selected.length === 0) {
		p.log.info("No MCP servers selected");
		return [];
	}

	// An existing optional-key server is left untouched: no token prompt for it.
	const existing = await findExistingOptional(selected as string[], catalog);
	for (const name of existing) {
		p.log.info(
			`${name} is already configured and stays unchanged. To change its token: claude mcp remove ${name}, then run setup again.`,
		);
	}
	await promptMissingKeys(
		(selected as string[]).filter((name) => !existing.includes(name)),
		catalog,
	);

	const s = p.spinner();
	s.start(`Installing ${selected.length} MCP servers...`);

	const { success, failed, kept } = await installMcpServers(
		selected as string[],
		catalog,
	);

	if (failed.length > 0) {
		s.stop(`Installed ${success.length}/${selected.length} MCP servers`);
		p.log.warn(`Failed: ${failed.join(", ")}`);
	} else {
		s.stop(`${success.length} MCP servers installed globally`);
	}

	if (success.length > 0) {
		p.log.success(`Installed: ${success.join(", ")}`);
	}

	if (kept.length > 0) {
		p.log.info(`Already configured, left unchanged: ${kept.join(", ")}`);
	}

	for (const command of getLoginCommands(success, catalog)) {
		p.log.info(`Finish sign-in in a terminal: ${command}`);
	}

	return selected as string[];
}
