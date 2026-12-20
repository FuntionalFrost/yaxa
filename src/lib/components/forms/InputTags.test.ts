import { describe, it, expect, vi } from 'vitest';
import { tick } from 'svelte';
import axe from 'axe-core';
import { renderComponent } from '#lib/testing/index.js';
import InputTags from './InputTags.svelte';

describe('InputTags', () => {
	it('adds tags via Enter and comma, prevents duplicates, and enforces maxTags', async () => {
		const onchange = vi.fn();
		const { target, cleanup } = renderComponent(InputTags, {
			value: ['svelte'],
			maxTags: 2,
			name: 'tags',
			onchange
		});

		try {
			const input = target.querySelector('input[type="text"]') as HTMLInputElement;

			// Duplicate ignored
			input.value = 'svelte';
			input.dispatchEvent(new Event('input', { bubbles: true }));
			await tick();
			input.dispatchEvent(new KeyboardEvent('keydown', { key: 'Enter', bubbles: true }));
			await tick();
			expect(target.querySelectorAll('[data-slot="tag"]')).toHaveLength(1);

			// Add second tag via comma
			input.value = 'yaxa';
			input.dispatchEvent(new Event('input', { bubbles: true }));
			await tick();
			input.dispatchEvent(new KeyboardEvent('keydown', { key: ',', bubbles: true }));
			await tick();
			expect(target.querySelectorAll('[data-slot="tag"]')).toHaveLength(2);
			expect(onchange).toHaveBeenLastCalledWith(['svelte', 'yaxa']);

			// Hidden inputs for FormData
			const hiddenInputs = target.querySelectorAll('input[type="hidden"][name="tags"]');
			expect(hiddenInputs).toHaveLength(2);

			// Third tag blocked by maxTags: 2
			input.value = 'tailwind';
			input.dispatchEvent(new Event('input', { bubbles: true }));
			await tick();
			input.dispatchEvent(new KeyboardEvent('keydown', { key: 'Enter', bubbles: true }));
			await tick();
			expect(target.textContent).not.toContain('tailwind');
		} finally {
			cleanup();
		}
	});

	it('removes tags via remove button and Backspace, and applies ui overrides', async () => {
		const { target, cleanup } = renderComponent(InputTags, {
			value: ['alpha', 'beta'],
			ui: {
				root: 'custom-tags-root',
				tag: 'custom-tag-pill'
			}
		});

		try {
			expect(target.querySelector('[data-slot="root"]')?.className).toContain('custom-tags-root');
			expect(target.querySelector('[data-slot="tag"]')?.className).toContain('custom-tag-pill');

			const removeAlpha = target.querySelector(
				'button[aria-label="Remove alpha"]'
			) as HTMLButtonElement;
			removeAlpha.click();
			await tick();
			expect(target.textContent).not.toContain('alpha');
			expect(target.querySelectorAll('[data-slot="tag"]')).toHaveLength(1);

			const input = target.querySelector('input[type="text"]') as HTMLInputElement;
			input.dispatchEvent(new KeyboardEvent('keydown', { key: 'Backspace', bubbles: true }));
			await tick();
			expect(target.querySelectorAll('[data-slot="tag"]')).toHaveLength(0);
		} finally {
			cleanup();
		}
	});

	it('passes automated axe-core accessibility audit', async () => {
		const { target, cleanup } = renderComponent(InputTags, {
			value: ['svelte', 'kit'],
			ariaLabel: 'Project tags'
		});
		try {
			const results = await axe.run(target, {
				rules: {
					'color-contrast': { enabled: false },
					region: { enabled: false }
				}
			});
			expect(results.violations).toEqual([]);
		} finally {
			cleanup();
		}
	});
});
