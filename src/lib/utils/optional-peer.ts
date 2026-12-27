/**
 * Runtime-opaque dynamic import helper for optional peer dependencies.
 *
 * Using `@vite-ignore` prevents Vite / Rolldown from statically resolving uninstalled
 * optional peer dependencies (such as `@libsql/client`, `drizzle-orm/libsql`, `drizzle-orm/d1`,
 * `@neondatabase/serverless`, or `drizzle-orm`) into empty `__vite-optional-peer-dep:*`
 * stubs that fail production builds with `[MISSING_EXPORT]`.
 */
export async function importOptionalPeer<T = Record<string, any>>(
	specifier: string,
	context: string
): Promise<T> {
	try {
		return (await import(/* @vite-ignore */ specifier)) as T;
	} catch (err) {
		const message = err instanceof Error ? err.message : String(err);
		throw new Error(
			`[yaxa-svelte] Optional peer dependency "${specifier}" is required for ${context}. Install it in your project (e.g. \`pnpm add ${specifier
				.split('/')
				.slice(0, specifier.startsWith('@') ? 2 : 1)
				.join('/')}\`). Original error: ${message}`,
			{ cause: err }
		);
	}
}

/**
 * Runtime-opaque relative internal module loader (for lazy server helpers/schemas)
 * with a `.js` -> `.ts` fallback when running directly against source files in Vitest.
 */
export async function importRelativeModule<T = Record<string, any>>(
	relJsPath: string,
	baseUrl: string
): Promise<T> {
	try {
		return (await import(/* @vite-ignore */ new URL(relJsPath, baseUrl).href)) as T;
	} catch {
		const tsPath = relJsPath.replace(/\.js$/, '.ts');
		return (await import(/* @vite-ignore */ new URL(tsPath, baseUrl).href)) as T;
	}
}
