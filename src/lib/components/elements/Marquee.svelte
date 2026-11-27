<script module lang="ts">
	import { tv, cn, type VariantProps } from '#lib/utils/cn.js';
	import type { Snippet } from 'svelte';

	export const marqueeVariants = tv({
		slots: {
			root: 'group relative flex overflow-hidden p-2 [--marquee-duration:30s] [--marquee-gap:1.5rem] [gap:var(--marquee-gap)]',
			track: 'flex shrink-0 justify-around [gap:var(--marquee-gap)] motion-reduce:animate-none',
			fadeStart:
				'pointer-events-none absolute z-10 from-white to-transparent dark:from-neutral-950',
			fadeEnd: 'pointer-events-none absolute z-10 from-white to-transparent dark:from-neutral-950'
		},
		variants: {
			orientation: {
				horizontal: {
					root: 'flex-row',
					track: 'flex-row',
					fadeStart: 'inset-y-0 left-0 w-16 bg-linear-to-r',
					fadeEnd: 'inset-y-0 right-0 w-16 bg-linear-to-l'
				},
				vertical: {
					root: 'flex-col',
					track: 'flex-col',
					fadeStart: 'inset-x-0 top-0 h-16 bg-linear-to-b',
					fadeEnd: 'inset-x-0 bottom-0 h-16 bg-linear-to-t'
				}
			}
		},
		defaultVariants: {
			orientation: 'horizontal'
		}
	});

	export type MarqueeVariants = VariantProps<typeof marqueeVariants>;
	export type MarqueeSlots = keyof typeof marqueeVariants.slots;

	export interface MarqueeProps {
		/** Scroll axis direction */
		orientation?: MarqueeVariants['orientation'];
		/** Reverse animation scroll direction */
		reverse?: boolean;
		/** Pause animation when hovering the marquee */
		pauseOnHover?: boolean;
		/** Render gradient fade masks along the edges */
		fade?: boolean;
		/** Number of repeating track clones for seamless looping */
		repeat?: number;
		/** CSS animation duration (e.g. '25s') */
		duration?: string;
		/** CSS flex gap between track items (e.g. '1.5rem') */
		gap?: string;
		/** Accessible landmark label */
		ariaLabel?: string;
		/** Items rendered inside each marquee track */
		children?: Snippet;
		/** Granular slot class overrides */
		ui?: Partial<Record<MarqueeSlots, string>>;
		/** Additional root classes */
		class?: string;
	}
</script>

<script lang="ts">
	import { useComponentUi, mergeUi } from '#lib/theme/ui-config.js';

	let {
		orientation = 'horizontal',
		reverse = false,
		pauseOnHover = true,
		fade = true,
		repeat = 2,
		duration = '30s',
		gap = '1.5rem',
		ariaLabel = 'Scrolling marquee',
		children,
		ui: localUi,
		class: className = ''
	}: MarqueeProps = $props();

	const getGlobalUi = useComponentUi('marquee');
	let ui = $derived(mergeUi(getGlobalUi(), localUi));

	let styles = $derived(marqueeVariants({ orientation }));
	let trackCount = $derived(Array.from({ length: Math.max(1, repeat) }, (_, i) => i));
</script>

<div
	role="region"
	aria-label={ariaLabel}
	data-slot="root"
	data-orientation={orientation}
	data-reverse={reverse ? 'true' : 'false'}
	data-pause-hover={pauseOnHover ? 'true' : 'false'}
	style:--marquee-duration={duration}
	style:--marquee-gap={gap}
	class={cn(styles.root(), className, ui?.root)}
>
	{#if fade}
		<div
			data-slot="fadeStart"
			aria-hidden="true"
			class={cn(styles.fadeStart(), ui?.fadeStart)}
		></div>
		<div data-slot="fadeEnd" aria-hidden="true" class={cn(styles.fadeEnd(), ui?.fadeEnd)}></div>
	{/if}

	{#each trackCount as idx (idx)}
		<div
			data-slot="track"
			aria-hidden={idx > 0 ? 'true' : undefined}
			class={cn(styles.track(), 'yaxa-marquee-track', ui?.track)}
		>
			{@render children?.()}
		</div>
	{/each}
</div>

<style>
	@keyframes yaxa-marquee-x {
		from {
			transform: translateX(0);
		}
		to {
			transform: translateX(calc(-100% - var(--marquee-gap)));
		}
	}

	@keyframes yaxa-marquee-y {
		from {
			transform: translateY(0);
		}
		to {
			transform: translateY(calc(-100% - var(--marquee-gap)));
		}
	}

	.yaxa-marquee-track {
		animation: yaxa-marquee-x var(--marquee-duration, 30s) linear infinite;
	}

	[data-orientation='vertical'] .yaxa-marquee-track {
		animation-name: yaxa-marquee-y;
	}

	[data-reverse='true'] .yaxa-marquee-track {
		animation-direction: reverse;
	}

	[data-pause-hover='true']:hover .yaxa-marquee-track {
		animation-play-state: paused;
	}

	@media (prefers-reduced-motion: reduce) {
		.yaxa-marquee-track {
			animation: none;
		}
	}
</style>
