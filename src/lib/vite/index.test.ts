import { describe, it, expect, vi } from 'vitest';
import { yaxa, scanSvelteKitRoutes } from './index.js';
import type { ResolvedConfig } from 'vite';

describe('yaxa Vite plugin', () => {
	it('returns a plugin array with vite-plugin-yaxa', () => {
		const plugins = yaxa();
		expect(plugins).toHaveLength(1);
		expect(plugins[0].name).toBe('vite-plugin-yaxa');
	});

	it('configures optimizeDeps and ssr.noExternal by default', () => {
		const [plugin] = yaxa();
		const configFn = plugin.config as () => Record<string, any>;
		const config = configFn();

		expect(config.resolve?.dedupe).toContain('svelte');
		expect(config.optimizeDeps?.include).toContain('tailwind-variants');
		expect(config.optimizeDeps?.exclude).toContain('svelte');
		expect(config.optimizeDeps?.exclude).toContain('bits-ui');
		expect(config.optimizeDeps?.exclude).toContain('yaxa-svelte');

		expect(config.ssr?.noExternal).toContain('yaxa-svelte');
		expect(config.ssr?.noExternal).toContain('bits-ui');
	});

	it('respects optimizeDeps: false', () => {
		const [plugin] = yaxa({ optimizeDeps: false });
		const configFn = plugin.config as () => Record<string, any>;
		const config = configFn();

		expect(config.optimizeDeps).toBeUndefined();
		expect(config.ssr?.noExternal).toBeDefined();
	});

	it('respects noExternal: false', () => {
		const [plugin] = yaxa({ noExternal: false });
		const configFn = plugin.config as () => Record<string, any>;
		const config = configFn();

		expect(config.optimizeDeps?.include).toBeDefined();
		expect(config.ssr).toBeUndefined();
	});

	it('warns in serve mode when tailwind plugin is missing', () => {
		const warnSpy = vi.spyOn(console, 'warn').mockImplementation(() => {});
		const [plugin] = yaxa({ checkTailwind: true });

		const mockConfig = {
			command: 'serve',
			plugins: [{ name: 'vite:css' }, { name: 'vite-plugin-svelte' }]
		} as unknown as ResolvedConfig;

		(plugin.configResolved as (config: ResolvedConfig) => void)(mockConfig);

		expect(warnSpy).toHaveBeenCalledOnce();
		expect(warnSpy.mock.calls[0][0]).toContain('Tailwind CSS v4 plugin not detected');

		warnSpy.mockRestore();
	});

	it('does not warn when tailwind plugin is present', () => {
		const warnSpy = vi.spyOn(console, 'warn').mockImplementation(() => {});
		const [plugin] = yaxa({ checkTailwind: true });

		const mockConfig = {
			command: 'serve',
			plugins: [{ name: '@tailwindcss/vite' }]
		} as unknown as ResolvedConfig;

		(plugin.configResolved as (config: ResolvedConfig) => void)(mockConfig);

		expect(warnSpy).not.toHaveBeenCalled();

		warnSpy.mockRestore();
	});

	it('discovers workspace static routes via scanSvelteKitRoutes and defines __YAXA_VITE_ROUTES__', () => {
		const discovered = scanSvelteKitRoutes(process.cwd());
		expect(discovered).toContain('/');
		expect(discovered).toContain('/theme');
		expect(discovered).toContain('/saas');
		expect(discovered).toContain('/privacy');
		expect(discovered).toContain('/terms');
		expect(discovered).toContain('/refunds');
		expect(discovered).toContain('/impressum');
		expect(discovered).not.toContain('/admin');
		expect(discovered).not.toContain('/docs/[slug]');

		const [plugin] = yaxa();
		const configFn = plugin.config as () => Record<string, any>;
		const config = configFn();
		expect(config.define?.__YAXA_VITE_ROUTES__).toBe(JSON.stringify(discovered));

		const [disabledPlugin] = yaxa({ autoDiscoverRoutes: false });
		const disabledConfig = (disabledPlugin.config as () => Record<string, any>)();
		expect(disabledConfig.define).toBeUndefined();
	});
});
