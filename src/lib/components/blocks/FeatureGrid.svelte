<script module lang="ts">
	import { tv, cn, type VariantProps } from '#lib/utils/cn.js';
	import type { IconSource } from '../elements/Icon.svelte';

	export interface FeatureItem {
		id: string | number;
		title: string;
		description: string;
		icon?: IconSource;
		tag?: string;
		href?: string;
	}

	export const featureGridVariants = tv({
		base: 'w-full py-12'
	});

	export interface FeatureGridSlots {
		root?: string;
		header?: string;
		title?: string;
		description?: string;
		grid?: string;
		item?: string;
		card?: string;
		icon?: string;
		itemTitle?: string;
		itemDescription?: string;
	}

	export type FeatureGridProps = VariantProps<typeof featureGridVariants> & {
		title?: string;
		description?: string;
		badge?: string;
		features?: FeatureItem[];
		columns?: 2 | 3 | 4;
		interactive?: boolean;
		ui?: FeatureGridSlots;
		class?: string;
	};
</script>

<script lang="ts">
	import { fromAction } from 'svelte/attachments';
	import Icon from '../elements/Icon.svelte';
	import Badge from '../elements/Badge.svelte';
	import Card from '../layout/Card.svelte';
	import { springTilt } from '../../actions/springTilt';
	import { staggerFly } from '../../motion/transitions';
	import { useComponentUi, mergeUi } from '#lib/theme/ui-config.js';

	let {
		title = 'Everything you need to ship faster',
		description = 'Production-ready primitives and architecture designed for modern full-stack apps.',
		badge = 'Features',
		features = [],
		columns = 3,
		interactive = true,
		ui: localUi,
		class: className = ''
	}: FeatureGridProps = $props();

	const getGlobalUi = useComponentUi('featureGrid');
	let ui = $derived(mergeUi(getGlobalUi() as FeatureGridSlots | undefined, localUi));

	let gridCols = $derived(
		columns === 2
			? 'grid-cols-1 md:grid-cols-2 max-w-4xl mx-auto'
			: columns === 4
				? 'grid-cols-1 sm:grid-cols-2 lg:grid-cols-4'
				: 'grid-cols-1 md:grid-cols-2 lg:grid-cols-3'
	);
</script>

<section data-slot="root" class={cn(featureGridVariants({ class: className }), ui?.root)}>
	{#if title || description || badge}
		<div data-slot="header" class={cn('mb-12 space-y-3 text-center', ui?.header)}>
			{#if badge}
				<div class="inline-flex">
					<Badge variant="subtle" color="primary" size="sm">
						{badge}
					</Badge>
				</div>
			{/if}

			{#if title}
				<h2
					data-slot="title"
					class={cn(
						'text-2xl font-extrabold tracking-tight text-neutral-900 sm:text-3xl dark:text-white',
						ui?.title
					)}
				>
					{title}
				</h2>
			{/if}

			{#if description}
				<p
					data-slot="description"
					class={cn(
						'mx-auto max-w-2xl text-sm text-neutral-600 dark:text-neutral-400',
						ui?.description
					)}
				>
					{description}
				</p>
			{/if}
		</div>
	{/if}

	<div data-slot="grid" class={cn('grid gap-6', gridCols, ui?.grid)}>
		{#each features as feature, idx (feature.id)}
			<div
				data-slot="item"
				in:staggerFly={{ index: idx, y: 24, duration: 320 }}
				{@attach fromAction(springTilt, () => ({ disabled: !interactive, max: 8, scale: 1.015 }))}
				class={cn('h-full', ui?.item)}
			>
				<Card
					class={cn(
						'group relative flex h-full flex-col justify-between p-6 transition-all duration-200 hover:shadow-xl dark:hover:border-neutral-700',
						ui?.card
					)}
				>
					<div>
						<!-- Icon & Tag Row -->
						<div class="mb-4 flex items-center justify-between">
							{#if feature.icon}
								<div
									data-slot="icon"
									class={cn(
										'flex h-10 w-10 items-center justify-center rounded-xl bg-primary-50 text-primary-600 transition-colors group-hover:bg-primary-600 group-hover:text-white dark:bg-primary-950/60 dark:text-primary-400',
										ui?.icon
									)}
								>
									<Icon name={feature.icon} size="sm" />
								</div>
							{/if}

							{#if feature.tag}
								<Badge size="xs" variant="subtle" color="primary">
									{feature.tag}
								</Badge>
							{/if}
						</div>

						<!-- Title -->
						<h3
							data-slot="item-title"
							class={cn('text-base font-bold text-neutral-900 dark:text-white', ui?.itemTitle)}
						>
							{feature.title}
						</h3>

						<!-- Description -->
						<p
							data-slot="item-description"
							class={cn(
								'mt-2 text-xs leading-relaxed text-neutral-600 dark:text-neutral-400',
								ui?.itemDescription
							)}
						>
							{feature.description}
						</p>
					</div>

					{#if feature.href}
						<div class="mt-4 border-t border-neutral-100 pt-3 dark:border-neutral-800/80">
							<a
								href={feature.href}
								class="inline-flex items-center gap-1 text-xs font-semibold text-primary-600 transition-colors hover:text-primary-700 dark:text-primary-400 dark:hover:text-primary-300"
							>
								Learn more
								<Icon name="arrow-right" size="xs" />
							</a>
						</div>
					{/if}
				</Card>
			</div>
		{/each}
	</div>
</section>
