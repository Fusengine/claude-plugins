/**
 * Stopping a command line tool with a message.
 */

/**
 * Stop with exit code 2: the command could not run.
 *
 * @param message - Reason, for the error output
 */
export function stop(message: string): never {
	console.error(message);
	process.exit(2);
}
