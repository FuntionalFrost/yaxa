import { describe, it, expect } from 'vitest';
import { mount, unmount } from 'svelte';
import {
	defineYaxaUi,
	mergeUi,
	mergeYaxaUiConfigs,
	type YaxaUiConfig,
	type UiSlotMap
} from './ui-config';
import UiConfigHarness from './UiConfigHarness.test.svelte';

describe('ui-config utilities & <YaxaApp ui={...}> propagation', () => {
	it('merges slot maps and resolves Tailwind utility conflicts cleanly', () => {
		const globalSlots: UiSlotMap = { root: 'rounded-full px-6 py-2', label: 'font-semibold' };
		const localSlots: UiSlotMap = { root: 'px-2 tracking-wide' };

		const merged = mergeUi(globalSlots, localSlots);
		expect(merged?.root).toContain('rounded-full');
		expect(merged?.root).toContain('px-2');
		expect(merged?.root).toContain('py-2');
		expect(merged?.root).toContain('tracking-wide');
		expect(merged?.root).not.toContain('px-6');
		expect(merged?.label).toBe('font-semibold');
	});

	it('merges nested YaxaUiConfig objects per component without losing sibling keys', () => {
		const outer = defineYaxaUi({
			button: { root: 'rounded-full px-6' },
			badge: { root: 'uppercase' }
		});
		const inner = defineYaxaUi({
			button: { root: 'px-3' }
		});

		const merged = mergeYaxaUiConfigs(outer, inner);
		expect(merged?.button?.root).toContain('rounded-full');
		expect(merged?.button?.root).toContain('px-3');
		expect(merged?.button?.root).not.toContain('px-6');
		expect(merged?.badge?.root).toBe('uppercase');
	});

	it('propagates global ui defaults from <YaxaApp> and allows local & nested overrides', () => {
		const target = document.createElement('div');
		document.body.appendChild(target);

		const globalUi: YaxaUiConfig = defineYaxaUi({
			yaxaApp: { root: 'ui-global-app-root' },
			button: { root: 'rounded-full px-6' },
			badge: { root: 'tracking-widest' },
			card: { root: 'rounded-2xl', header: 'bg-neutral-100', body: 'space-y-4' },
			input: { base: 'border-2' }
		});

		const nestedUi: YaxaUiConfig = defineYaxaUi({
			button: { root: 'px-10' }
		});

		const instance = mount(UiConfigHarness, {
			target,
			props: { globalUi, nestedUi }
		});

		try {
			const appRoot = target.querySelector('[data-slot="root"]');
			expect(appRoot?.className).toContain('ui-global-app-root');

			const globalScope = target.querySelector('#global-scope')!;
			const globalBtn = globalScope.querySelector('[data-testid="btn-global"]')!;
			expect(globalBtn.className).toContain('rounded-full');
			expect(globalBtn.className).toContain('px-6');

			const localBtn = globalScope.querySelector('[data-testid="btn-local"]')!;
			expect(localBtn.className).toContain('rounded-full');
			expect(localBtn.className).toContain('px-2');
			expect(localBtn.className).not.toContain('px-6');

			const cardHeader = globalScope.querySelector('[data-slot="header"]')!;
			expect(cardHeader.className).toContain('bg-neutral-100');

			const inputEl = globalScope.querySelector('input[data-slot="base"]')!;
			expect(inputEl.className).toContain('border-2');

			const nestedScope = target.querySelector('#nested-scope')!;
			const nestedBtn = nestedScope.querySelector('[data-testid="btn-nested"]')!;
			expect(nestedBtn.className).toContain('rounded-full');
			expect(nestedBtn.className).toContain('px-10');
			expect(nestedBtn.className).not.toContain('px-6');

			const nestedBadge = nestedScope.querySelector('#nested-badge-wrap [data-slot="root"]')!;
			expect(nestedBadge.className).toContain('tracking-widest');
		} finally {
			unmount(instance);
			target.remove();
		}
	});
});
