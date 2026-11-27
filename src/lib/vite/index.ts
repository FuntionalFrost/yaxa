import type { Plugin, ResolvedConfig, UserConfig } from 'vite';
import { discoverRoutesFromPaths } from '../site/sitemap.js';

interface DirEntryLike {
	name: string;
	isDirectory(): boolean;
	isFile(): boolean;
}

interface NodeFsLike {
	existsSync(path: string): boolean;
	readdirSync(path: string, options: { withFileTypes: true }): DirEntryLike[];
}

interface NodePathLike {
	join(...paths: string[]): string;
	relative(from: string, to: string): string;
}

interface NodeProcessLike {
	cwd?: () => string;
	env?: Record<string, string | undefined>;
	getBuiltinModule?: (id: string) => unknown;
}

export interface YaxaPluginOptions {
	/**
	 * Pre-bundle core UI dependencies for fast hot module reloading.
	 * @default true
	 */
	optimizeDeps?: boolean;
	/**
	 * Prevent SSR externalization issues in SvelteKit for runes/component dependencies.
	 * @default true
	 */
	noExternal?: boolean;
	/**
	 * Warn in dev mode if @tailwindcss/vite is not detected in plugins.
	 * @default true
	 */
	checkTailwind?: boolean;
	/**
	 * Automatically scan `src/routes` for static `+page.svelte` routes and feed them to
	 * `createSitemapHandler` / `createYaxaHook`.
	 * @default true
	 */
	autoDiscoverRoutes?: boolean;
}

/**
 * Scans `src/routes` under the given root directory (when running in Node.js) and returns
 * normalized public URL paths for static SvelteKit pages. Safe to import in browser bundles
 * with zero static `node:*` imports.
 */
export function scanSvelteKitRoutes(rootDir?: string): string[] {
	const proc = (globalThis as { process?: NodeProcessLike }).process;
	const fs = proc?.getBuiltinModule?.('node:fs') as NodeFsLike | undefined;
	const path = proc?.getBuiltinModule?.('node:path') as NodePathLike | undefined;
	if (!fs || !path) {
		return [];
	}

	const baseDir = rootDir || proc?.cwd?.() || '.';
	const routesDir = path.join(baseDir, 'src', 'routes');
	if (!fs.existsSync(routesDir)) {
		return [];
	}

	const collected: string[] = [];
	const walk = (dir: string) => {
		for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
			const fullPath = path.join(dir, entry.name);
			if (entry.isDirectory()) {
				walk(fullPath);
			} else if (entry.isFile() && entry.name === '+page.svelte') {
				const rel = path.relative(routesDir, fullPath).replace(/\\/g, '/');
				collected.push(`src/routes/${rel}`);
			}
		}
	};

	walk(routesDir);
	return discoverRoutesFromPaths(collected);
}

/**
 * Yaxa Vite Plugin for SvelteKit.
 * Configures optimal SSR bundling, dependency pre-bundling, route auto-discovery for sitemaps,
 * and Tailwind v4 validation.
 *
 * Usage in vite.config.ts:
 * ```ts
 * import tailwindcss from '@tailwindcss/vite';
 * import { sveltekit } from '@sveltejs/kit/vite';
 * import { yaxa } from 'yaxa-svelte/vite';
 * import { defineConfig } from 'vite';
 *
 * export default defineConfig({
 *   plugins: [tailwindcss(), sveltekit(), yaxa()]
 * });
 * ```
 */
export function yaxa(options: YaxaPluginOptions = {}): Plugin[] {
	const {
		optimizeDeps = true,
		noExternal = true,
		checkTailwind = true,
		autoDiscoverRoutes = true
	} = options;

	return [
		{
			name: 'vite-plugin-yaxa',
			config(userConfig?: UserConfig) {
				const proc = (globalThis as { process?: NodeProcessLike }).process;
				let discoveredRoutes: string[] | undefined;

				if (autoDiscoverRoutes) {
					discoveredRoutes = scanSvelteKitRoutes(userConfig?.root);
					if (!proc?.env?.VITEST) {
						(globalThis as Record<string, unknown>).__YAXA_STATIC_ROUTES__ = discoveredRoutes;
					}
				}

				return {
					resolve: {
						dedupe: [
							'svelte',
							'svelte/internal',
							'svelte/internal/client',
							'svelte/internal/server'
						]
					},
					...(discoveredRoutes !== undefined
						? {
								define: {
									__YAXA_VITE_ROUTES__: JSON.stringify(discoveredRoutes)
								}
							}
						: {}),
					...(optimizeDeps
						? {
								optimizeDeps: {
									include: ['tailwind-variants'],
									exclude: ['svelte', 'bits-ui', 'yaxa-svelte']
								}
							}
						: {}),
					...(noExternal
						? {
								ssr: {
									noExternal: ['yaxa-svelte', 'bits-ui']
								}
							}
						: {})
				};
			},
			configResolved(config: ResolvedConfig) {
				if (!checkTailwind || config.command !== 'serve') return;
				const hasTailwind = config.plugins.some((p) => p.name.includes('tailwind'));
				if (!hasTailwind) {
					console.warn(
						'\x1b[33m[yaxa]\x1b[0m Tailwind CSS v4 plugin not detected in vite.config.ts. ' +
							'Add `@tailwindcss/vite` to your plugins array for styling to work properly.'
					);
				}
			}
		}
	];
}
