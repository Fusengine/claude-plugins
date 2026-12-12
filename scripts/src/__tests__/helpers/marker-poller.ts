/**
 * Test helper: a second process that reads a file in a tight loop and counts the reads
 * that failed. The test never compares durations: it waits until the poller has made a
 * number of reads (before and after the operation under test), so a loaded machine only
 * makes the test slower, never wrong.
 */
import { readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";

const WAIT_LIMIT_MS = 60_000;
const STEP_MS = 2;

/**
 * Start a poller on `file`. It writes its read count to a progress file every 50 reads
 * and prints `{bad, n}` once `stop()` is called.
 *
 * @param file - File to read in a loop
 * @param dir - Folder for the poller's own progress and stop files
 * @returns Controls of the running poller; call `kill()` in a `finally` so a failed test leaves no process
 */
export function startPoller(file: string, dir: string) {
	const stopFlag = join(dir, "poller.stop");
	const progress = join(dir, "poller.reads");
	const progressTmp = `${progress}.tmp`;
	// Progress is published by rename: a half-written file would read as 0 and end a wait early.
	const run = Bun.spawn(
		[
			process.execPath,
			"-e",
			`const fs=require("fs");let bad=0,n=0;
			while(!fs.existsSync(${JSON.stringify(stopFlag)})){n++;try{fs.readFileSync(${JSON.stringify(file)},"utf8")}catch{bad++}
			if(n%50===0){fs.writeFileSync(${JSON.stringify(progressTmp)},String(n));fs.renameSync(${JSON.stringify(progressTmp)},${JSON.stringify(progress)});}}
			console.log(JSON.stringify({bad,n}));`,
		],
		{ stdout: "pipe" },
	);
	/** Reads made so far (0 until the first progress write). */
	const reads = (): number => {
		try {
			return Number(readFileSync(progress, "utf8")) || 0;
		} catch {
			return 0;
		}
	};
	const limit = () => Date.now() + WAIT_LIMIT_MS;
	return {
		reads,
		/** Block (synchronously, for a callback that cannot await) until `more` further reads were made. */
		waitMoreSync(more: number): void {
			const target = reads() + more;
			const end = limit();
			while (reads() < target) {
				if (Date.now() > end) throw new Error(`poller made no progress (${reads()} of ${target} reads)`);
				Bun.sleepSync(STEP_MS);
			}
		},
		/** Wait until `more` further reads were made. */
		async waitMore(more: number): Promise<void> {
			const target = reads() + more;
			const end = limit();
			while (reads() < target) {
				if (Date.now() > end) throw new Error(`poller made no progress (${reads()} of ${target} reads)`);
				await Bun.sleep(STEP_MS);
			}
		},
		/** Stop the poller and give its totals. */
		async stop(): Promise<{ bad: number; n: number }> {
			writeFileSync(stopFlag, "x");
			return JSON.parse(await new Response(run.stdout).text()) as { bad: number; n: number };
		},
		/** End the process whatever its state (no effect once it has stopped). */
		async kill(): Promise<void> {
			run.kill();
			await run.exited;
		},
	};
}
