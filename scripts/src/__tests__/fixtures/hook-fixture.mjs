/**
 * Deterministic test hook fixture (no shell required).
 * Invoked as `bun hook-fixture.mjs <mode> [arg]`; behaviour selected by <mode>.
 * Used by hook-executor tests to exercise the shell-free spawn path cross-platform.
 */
const mode = process.argv[2];
const arg = process.argv[3];

switch (mode) {
	case "stdout":
		process.stdout.write("hello-world");
		break;
	case "ctx":
		process.stdout.write(JSON.stringify({ additionalContext: arg }));
		break;
	case "plain":
		process.stdout.write("plain text output");
		break;
	case "block":
		process.stderr.write("blocked reason");
		process.exit(2);
	case "fail":
		process.stderr.write("boom");
		process.exit(3);
	case "stdin": {
		const chunks = [];
		for await (const c of process.stdin) chunks.push(c);
		process.stdout.write(`STDIN:${Buffer.concat(chunks).toString()}`);
		break;
	}
	case "sleep":
		await new Promise((r) => setTimeout(r, 50));
		process.stdout.write(arg || "slept");
		break;
	case "rendezvous": {
		// `rendezvous <dir> <count> <id>`: say "started", then wait until <count> hooks said so.
		// Only a run where all hooks are alive at once gets "met"; a sequential run waits here
		// for hooks that cannot start yet and gives up at the deadline with "alone". No timing
		// of the machine is compared: load only delays the hooks, it never changes the answer.
		const { readdirSync, writeFileSync } = await import("node:fs");
		const [dir, count, id] = [arg, Number(process.argv[4]), process.argv[5]];
		writeFileSync(`${dir}/${id}`, "");
		const deadline = Date.now() + 15_000;
		while (readdirSync(dir).length < count && Date.now() < deadline) await new Promise((r) => setTimeout(r, 5));
		const met = readdirSync(dir).length >= count;
		process.stdout.write(JSON.stringify({ additionalContext: `${met ? "met" : "alone"}-${id}` }));
		break;
	}
	default:
		break;
}
process.exit(0);
