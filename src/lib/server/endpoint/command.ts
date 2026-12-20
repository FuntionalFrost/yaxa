export interface YaxaCommandContext {
	/** Positional CLI arguments after the command name. */
	args: string[];
	/** Parsed `--key=value` or `--flag` options. */
	flags: Record<string, string | boolean>;
	/** Current working directory where the CLI was invoked. */
	cwd: string;
	/** Standard output logger. */
	log: (message: string) => void;
	/** Standard error logger. */
	error: (message: string) => void;
}

export interface YaxaCommandDefinition {
	/** Command name invoked via `yaxa <name>` or `yaxa run <name>`. */
	name: string;
	/** Short description shown in `yaxa list` and `yaxa --help`. */
	description?: string;
	/** Command execution handler. Returning a non-zero number sets the exit code. */
	run: (context: YaxaCommandContext) => Promise<void | number> | void | number;
}

/**
 * Defines a typed project CLI command for `src/lib/server/commands/*.command.ts`,
 * auto-discovered by the `yaxa` CLI (`npx yaxa list` / `npx yaxa run <name>`).
 */
export function defineCommand(definition: YaxaCommandDefinition): YaxaCommandDefinition {
	return definition;
}
