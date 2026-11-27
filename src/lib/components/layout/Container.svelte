<script module lang="ts">
	import { tv, cn, type VariantProps } from '#lib/utils/cn.js';
	import type { Snippet } from 'svelte';

	export const containerVariants = tv({
		base: 'mx-auto px-4 sm:px-6 lg:px-8 w-full',
		variants: {
			size: {
				sm: 'max-w-3xl',
				md: 'max-w-5xl',
				lg: 'max-w-7xl',
				xl: 'max-w-(--breakpoint-xl)',
				'2xl': 'max-w-(--breakpoint-2xl)',
				full: 'max-w-full'
			}
		},
		defaultVariants: {
			size: 'lg'
		}
	});

	export interface ContainerSlots {
		root?: string;
	}

	export type ContainerProps = VariantProps<typeof containerVariants> & {
		ui?: ContainerSlots;
		class?: string;
		children?: Snippet;
	};
</script>

<script lang="ts">
	import { useComponentUi, mergeUi } from '#lib/theme/ui-config.js';

	let { size = 'lg', ui: localUi, class: className = '', children }: ContainerProps = $props();

	const getGlobalUi = useComponentUi('container');
	let ui = $derived(mergeUi(getGlobalUi(), localUi));
</script>

<div data-slot="root" class={cn(containerVariants({ size, class: className }), ui?.root)}>
	{#if children}
		{@render children()}
	{/if}
</div>
