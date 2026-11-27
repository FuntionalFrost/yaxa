import { describe, it, expect, vi, afterEach } from 'vitest';
import { createRawSnippet, flushSync } from 'svelte';
import { renderComponent } from '#lib/testing/index.js';
import CopyButton from './CopyButton.svelte';
import Marquee from './Marquee.svelte';
import ScrollArea from './ScrollArea.svelte';

const sampleSnippet = (html: string) =>
	createRawSnippet(() => ({
		render: () => html
	}));

describe('CopyButton, Marquee & ScrollArea Primitives', () => {
	afterEach(() => {
		vi.restoreAllMocks();
	});

	it('CopyButton copies value on click, triggers oncopy callback, and resets copied state after timeout', async () => {
		vi.useFakeTimers();
		const writeText = vi.fn().mockResolvedValue(undefined);
		Object.defineProperty(navigator, 'clipboard', {
			value: { writeText },
			configurable: true
		});

		const oncopy = vi.fn();
		const { target, cleanup } = renderComponent(CopyButton, {
			value: 'pnpm add yaxa-svelte',
			label: 'Copy Install',
			timeout: 1500,
			oncopy
		});

		try {
			const btn = target.querySelector('button[data-slot="root"]') as HTMLButtonElement;
			expect(btn).toBeTruthy();
			expect(btn.getAttribute('data-copied')).toBe('false');
			expect(btn.textContent).toContain('Copy Install');

			btn.click();
			await vi.advanceTimersByTimeAsync(0);
			flushSync();

			expect(writeText).toHaveBeenCalledWith('pnpm add yaxa-svelte');
			expect(oncopy).toHaveBeenCalledWith('pnpm add yaxa-svelte');
			expect(btn.getAttribute('data-copied')).toBe('true');
			expect(btn.textContent).toContain('Copied');

			await vi.advanceTimersByTimeAsync(1600);
			flushSync();
			expect(btn.getAttribute('data-copied')).toBe('false');
		} finally {
			vi.useRealTimers();
			cleanup();
		}
	});

	it('Marquee renders primary and aria-hidden clone tracks with orientation & fade masks', () => {
		const { target, cleanup } = renderComponent(Marquee, {
			orientation: 'horizontal',
			repeat: 3,
			reverse: true,
			fade: true,
			children: sampleSnippet('<span>Vercel</span>')
		});

		const root = target.querySelector('[data-slot="root"]') as HTMLElement;
		expect(root).toBeTruthy();
		expect(root.getAttribute('data-orientation')).toBe('horizontal');
		expect(root.getAttribute('data-reverse')).toBe('true');

		const tracks = target.querySelectorAll('[data-slot="track"]');
		expect(tracks).toHaveLength(3);
		expect(tracks[0].getAttribute('aria-hidden')).toBeNull();
		expect(tracks[1].getAttribute('aria-hidden')).toBe('true');
		expect(tracks[2].getAttribute('aria-hidden')).toBe('true');

		expect(target.querySelector('[data-slot="fadeStart"]')).toBeTruthy();
		expect(target.querySelector('[data-slot="fadeEnd"]')).toBeTruthy();

		cleanup();
	});

	it('ScrollArea renders accessible region viewport with maxHeight style and fade masks', () => {
		const { target, cleanup } = renderComponent(ScrollArea, {
			maxHeight: 240,
			ariaLabel: 'Audit log stream',
			children: sampleSnippet('<div><p>Log entry 1</p><p>Log entry 2</p></div>')
		});

		const viewport = target.querySelector('[data-slot="viewport"]') as HTMLElement;
		expect(viewport).toBeTruthy();
		expect(viewport.getAttribute('role')).toBe('region');
		expect(viewport.getAttribute('aria-label')).toBe('Audit log stream');
		expect(viewport.style.maxHeight).toBe('240px');
		expect(target.querySelector('[data-slot="fadeStart"]')).toBeTruthy();
		expect(target.querySelector('[data-slot="fadeEnd"]')).toBeTruthy();

		cleanup();
	});
});
