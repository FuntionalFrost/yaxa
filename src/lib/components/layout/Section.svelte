<script module lang="ts">
	import type { Snippet } from 'svelte';

	export interface SectionSlots {
		root?: string;
		header?: string;
		badge?: string;
		title?: string;
		description?: string;
	}

	export interface SectionProps {
		id?: string;
		title?: string;
		description?: string;
		badge?: string;
		align?: 'left' | 'center';
		ui?: SectionSlots;
		class?: string;
		header?: Snippet;
		children?: Snippet;
	}
</script>

<script lang="ts">
	import Container from './Container.svelte';
	import { cn } from '#lib/utils/cn.js';
	import { useComponentUi, mergeUi } from '#lib/theme/ui-config.js';

	let {
		id,
		title,
		description,
		badge,
		align = 'center',
		ui: localUi,
		class: className = '',
		header,
		children
	}: SectionProps = $props();

	const getGlobalUi = useComponentUi('section');
	let ui = $derived(mergeUi(getGlobalUi(), localUi));
</script>

<section {id} data-slot="root" class={cn('py-16 sm:py-24', ui?.root, className)}>
	<Container>
		{#if header}
			<div data-slot="header" class={ui?.header}>
				{@render header()}
			</div>
		{:else if title || description || badge}
			<div
				data-slot="header"
				class={cn(
					'mb-12',
					align === 'center' ? 'mx-auto max-w-3xl text-center' : 'max-w-2xl text-left',
					ui?.header
				)}
			>
				{#if badge}
					<span
						data-slot="badge"
						class={cn(
							'mb-4 inline-flex items-center rounded-full bg-primary-50 px-3 py-1 text-sm font-semibold text-primary-700 ring-1 ring-primary-500/20 dark:bg-primary-950/60 dark:text-primary-300 dark:ring-primary-500/30',
							ui?.badge
						)}
					>
						{badge}
					</span>
				{/if}
				{#if title}
					<h2
						data-slot="title"
						class={cn(
							'text-3xl font-extrabold tracking-tight text-neutral-900 sm:text-4xl dark:text-white',
							ui?.title
						)}
					>
						{title}
					</h2>
				{/if}
				{#if description}
					<p
						data-slot="description"
						class={cn('mt-4 text-lg text-neutral-600 dark:text-neutral-400', ui?.description)}
					>
						{description}
					</p>
				{/if}
			</div>
		{/if}

		{#if children}
			{@render children()}
		{/if}
	</Container>
</section>
