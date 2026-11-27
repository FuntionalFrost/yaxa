<script module lang="ts">
	import { tv, cn, type VariantProps } from '#lib/utils/cn.js';
	import type { Snippet } from 'svelte';

	export const scrollAreaVariants = tv({
		slots: {
			root: 'relative overflow-hidden rounded-xl',
			viewport:
				'h-full w-full overflow-auto scroll-smooth focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--yaxa-ring)] [scrollbar-width:thin]',
			fadeStart:
				'pointer-events-none absolute z-10 transition-opacity duration-150 from-white to-transparent dark:from-neutral-900',
			fadeEnd:
				'pointer-events-none absolute z-10 transition-opacity duration-150 from-white to-transparent dark:from-neutral-900'
		},
		variants: {
			orientation: {
				vertical: {
					viewport: 'overflow-y-auto overflow-x-hidden',
					fadeStart: 'inset-x-0 top-0 h-8 bg-linear-to-b',
					fadeEnd: 'inset-x-0 bottom-0 h-8 bg-linear-to-t'
				},
				horizontal: {
					viewport: 'overflow-x-auto overflow-y-hidden',
					fadeStart: 'inset-y-0 left-0 w-8 bg-linear-to-r',
					fadeEnd: 'inset-y-0 right-0 w-8 bg-linear-to-l'
				},
				both: {
					viewport: 'overflow-auto',
					fadeStart: 'inset-x-0 top-0 h-8 bg-linear-to-b',
					fadeEnd: 'inset-x-0 bottom-0 h-8 bg-linear-to-t'
				}
			},
			bordered: {
				true: {
					root: 'border border-neutral-200 bg-white dark:border-neutral-800 dark:bg-neutral-900'
				},
				false: { root: '' }
			}
		},
		defaultVariants: {
			orientation: 'vertical',
			bordered: true
		}
	});

	export type ScrollAreaVariants = VariantProps<typeof scrollAreaVariants>;
	export type ScrollAreaSlots = keyof typeof scrollAreaVariants.slots;

	export interface ScrollAreaProps {
		/** Allowed scroll direction */
		orientation?: ScrollAreaVariants['orientation'];
		/** Maximum height constraint (number in px or CSS length string) */
		maxHeight?: string | number;
		/** Render rounded container border and card background */
		bordered?: boolean;
		/** Render edge gradient scroll indicators */
		showFade?: boolean;
		/** Accessible label for the scrollable region */
		ariaLabel?: string;
		/** Scrollable body content */
		children?: Snippet;
		/** Granular slot class overrides */
		ui?: Partial<Record<ScrollAreaSlots, string>>;
		/** Additional root classes */
		class?: string;
	}
</script>

<script lang="ts">
	import { useComponentUi, mergeUi } from '#lib/theme/ui-config.js';

	let {
		orientation = 'vertical',
		maxHeight = '18rem',
		bordered = true,
		showFade = true,
		ariaLabel = 'Scrollable content',
		children,
		ui: localUi,
		class: className = ''
	}: ScrollAreaProps = $props();

	const getGlobalUi = useComponentUi('scrollArea');
	let ui = $derived(mergeUi(getGlobalUi(), localUi));

	let atStart = $state(true);
	let atEnd = $state(false);

	let styles = $derived(scrollAreaVariants({ orientation, bordered }));
	let maxHeightValue = $derived(typeof maxHeight === 'number' ? `${maxHeight}px` : maxHeight);

	function handleScroll(event: Event) {
		const el = event.currentTarget as HTMLElement;
		if (orientation === 'horizontal') {
			atStart = el.scrollLeft <= 2;
			atEnd = el.scrollLeft + el.clientWidth >= el.scrollWidth - 2;
		} else {
			atStart = el.scrollTop <= 2;
			atEnd = el.scrollTop + el.clientHeight >= el.scrollHeight - 2;
		}
	}
</script>

<div data-slot="root" class={cn(styles.root(), className, ui?.root)}>
	{#if showFade}
		<div
			data-slot="fadeStart"
			aria-hidden="true"
			class={cn(styles.fadeStart(), atStart ? 'opacity-0' : 'opacity-100', ui?.fadeStart)}
		></div>
		<div
			data-slot="fadeEnd"
			aria-hidden="true"
			class={cn(styles.fadeEnd(), atEnd ? 'opacity-0' : 'opacity-100', ui?.fadeEnd)}
		></div>
	{/if}

	<!-- svelte-ignore a11y_no_noninteractive_tabindex -->
	<div
		data-slot="viewport"
		role="region"
		aria-label={ariaLabel}
		tabindex={0}
		style:max-height={maxHeightValue}
		onscroll={handleScroll}
		class={cn(styles.viewport(), ui?.viewport)}
	>
		{@render children?.()}
	</div>
</div>
