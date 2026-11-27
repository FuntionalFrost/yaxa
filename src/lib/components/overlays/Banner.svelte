<script module lang="ts">
	import { tv, cn, type VariantProps } from '#lib/utils/cn.js';
	import type { Snippet } from 'svelte';
	import type { IconSource } from '../elements/Icon.svelte';

	export const bannerVariants = tv({
		slots: {
			root: 'relative w-full border-b transition-colors duration-150',
			container:
				'mx-auto flex max-w-7xl items-center justify-between gap-3 px-4 py-2.5 sm:px-6 lg:px-8',
			icon: 'flex shrink-0 items-center justify-center',
			content: 'flex min-w-0 flex-1 flex-wrap items-center gap-x-2 gap-y-0.5 text-sm',
			title: 'font-semibold',
			description: 'text-sm',
			actions: 'flex shrink-0 items-center gap-2',
			close:
				'shrink-0 rounded-lg p-1 opacity-75 transition-opacity hover:opacity-100 focus-visible:ring-2 focus-visible:ring-[var(--yaxa-ring)] focus-visible:outline-none'
		},
		variants: {
			color: {
				primary: {},
				neutral: {},
				info: {},
				success: {},
				warning: {},
				error: {}
			},
			variant: {
				solid: {},
				subtle: {},
				outline: {}
			},
			sticky: {
				true: {
					root: 'sticky top-0 z-40'
				},
				false: {}
			}
		},
		compoundVariants: [
			{
				color: 'primary',
				variant: 'solid',
				class: {
					root: 'border-primary-700 bg-primary-600 text-white dark:border-primary-600 dark:bg-primary-600'
				}
			},
			{
				color: 'neutral',
				variant: 'solid',
				class: {
					root: 'border-neutral-800 bg-neutral-900 text-white dark:border-neutral-700 dark:bg-neutral-800'
				}
			},
			{
				color: 'info',
				variant: 'solid',
				class: { root: 'border-sky-800 bg-sky-700 text-white' }
			},
			{
				color: 'success',
				variant: 'solid',
				class: { root: 'border-emerald-800 bg-emerald-700 text-white' }
			},
			{
				color: 'warning',
				variant: 'solid',
				class: { root: 'border-amber-600 bg-amber-500 text-neutral-950' }
			},
			{
				color: 'error',
				variant: 'solid',
				class: { root: 'border-rose-700 bg-rose-600 text-white' }
			},
			{
				color: 'primary',
				variant: 'subtle',
				class: {
					root: 'border-primary-200 bg-primary-50 text-primary-900 dark:border-primary-900/60 dark:bg-primary-950/50 dark:text-primary-200'
				}
			},
			{
				color: 'neutral',
				variant: 'subtle',
				class: {
					root: 'border-neutral-200 bg-neutral-100 text-neutral-900 dark:border-neutral-800 dark:bg-neutral-900 dark:text-neutral-200'
				}
			},
			{
				color: 'info',
				variant: 'subtle',
				class: {
					root: 'border-sky-200 bg-sky-50 text-sky-900 dark:border-sky-900/60 dark:bg-sky-950/40 dark:text-sky-200'
				}
			},
			{
				color: 'success',
				variant: 'subtle',
				class: {
					root: 'border-emerald-200 bg-emerald-50 text-emerald-900 dark:border-emerald-900/60 dark:bg-emerald-950/40 dark:text-emerald-200'
				}
			},
			{
				color: 'warning',
				variant: 'subtle',
				class: {
					root: 'border-amber-200 bg-amber-50 text-amber-950 dark:border-amber-900/60 dark:bg-amber-950/40 dark:text-amber-200'
				}
			},
			{
				color: 'error',
				variant: 'subtle',
				class: {
					root: 'border-rose-200 bg-rose-50 text-rose-900 dark:border-rose-900/60 dark:bg-rose-950/40 dark:text-rose-200'
				}
			},
			{
				color: 'primary',
				variant: 'outline',
				class: {
					root: 'border-primary-300 bg-white text-primary-700 dark:border-primary-800 dark:bg-neutral-950 dark:text-primary-300'
				}
			},
			{
				color: 'neutral',
				variant: 'outline',
				class: {
					root: 'border-neutral-200 bg-white text-neutral-800 dark:border-neutral-800 dark:bg-neutral-950 dark:text-neutral-200'
				}
			},
			{
				color: 'info',
				variant: 'outline',
				class: {
					root: 'border-sky-300 bg-white text-sky-800 dark:border-sky-800 dark:bg-neutral-950 dark:text-sky-300'
				}
			},
			{
				color: 'success',
				variant: 'outline',
				class: {
					root: 'border-emerald-300 bg-white text-emerald-800 dark:border-emerald-800 dark:bg-neutral-950 dark:text-emerald-300'
				}
			},
			{
				color: 'warning',
				variant: 'outline',
				class: {
					root: 'border-amber-300 bg-white text-amber-800 dark:border-amber-800 dark:bg-neutral-950 dark:text-amber-300'
				}
			},
			{
				color: 'error',
				variant: 'outline',
				class: {
					root: 'border-rose-300 bg-white text-rose-800 dark:border-rose-800 dark:bg-neutral-950 dark:text-rose-300'
				}
			}
		],
		defaultVariants: {
			color: 'primary',
			variant: 'solid',
			sticky: false
		}
	});

	export type BannerVariants = VariantProps<typeof bannerVariants>;
	export type BannerSlots = keyof typeof bannerVariants.slots;

	export interface BannerProps {
		/** Optional unique ID; when set, dismissal is remembered in localStorage */
		id?: string;
		/** Controls banner visibility */
		open?: boolean;
		/** Semantic color palette */
		color?: BannerVariants['color'];
		/** Visual style variant */
		variant?: BannerVariants['variant'];
		/** Stick banner to top of viewport */
		sticky?: boolean;
		/** Short headline text */
		title?: string;
		/** Secondary description text */
		description?: string;
		/** Leading icon name or custom Svelte component */
		icon?: IconSource;
		/** Optional CTA link URL */
		href?: string;
		/** Label for optional CTA link button */
		actionLabel?: string;
		/** Allow user to dismiss the banner */
		closable?: boolean;
		/** Callback fired when dismissed */
		onclose?: () => void;
		/** Custom actions snippet */
		actions?: Snippet;
		/** Custom body content snippet */
		children?: Snippet;
		/** Granular slot class overrides */
		ui?: Partial<Record<BannerSlots, string>>;
		/** Additional root classes */
		class?: string;
	}
</script>

<script lang="ts">
	import { onMount } from 'svelte';
	import Icon from '../elements/Icon.svelte';
	import { useComponentUi, mergeUi } from '#lib/theme/ui-config.js';

	let {
		id,
		open = $bindable(true),
		color = 'primary',
		variant = 'solid',
		sticky = false,
		title,
		description,
		icon,
		href,
		actionLabel = 'Learn more',
		closable = true,
		onclose,
		actions,
		children,
		ui: localUi,
		class: className = ''
	}: BannerProps = $props();

	const getGlobalUi = useComponentUi('banner');
	let ui = $derived(mergeUi(getGlobalUi(), localUi));

	let dismissedByStorage = $state(false);
	const isOpen = $derived(open && !dismissedByStorage);
	const slots = $derived(bannerVariants({ color, variant, sticky }));

	const defaultIcon = $derived.by<IconSource>(() => {
		if (icon) return icon;
		switch (color) {
			case 'success':
				return 'check';
			case 'warning':
			case 'error':
				return 'alert';
			case 'info':
				return 'info';
			default:
				return 'sparkles';
		}
	});

	onMount(() => {
		if (!id) return;
		try {
			if (window.localStorage.getItem(`yaxa-banner-dismissed:${id}`) === 'true') {
				dismissedByStorage = true;
				open = false;
			}
		} catch {
			// Ignore storage access errors
		}
	});

	function handleClose() {
		open = false;
		dismissedByStorage = true;
		if (id && typeof window !== 'undefined') {
			try {
				window.localStorage.setItem(`yaxa-banner-dismissed:${id}`, 'true');
			} catch {
				// Ignore storage access errors
			}
		}
		onclose?.();
	}
</script>

{#if isOpen}
	<div
		data-slot="root"
		role="region"
		aria-label={title || 'Announcement'}
		class={cn(slots.root({ class: ui?.root }), className)}
	>
		<div data-slot="container" class={slots.container({ class: ui?.container })}>
			<div class="flex min-w-0 flex-1 items-center gap-3">
				<span data-slot="icon" class={slots.icon({ class: ui?.icon })}>
					<Icon name={defaultIcon} size="sm" />
				</span>

				<div data-slot="content" class={slots.content({ class: ui?.content })}>
					{#if title}
						<span data-slot="title" class={slots.title({ class: ui?.title })}>{title}</span>
					{/if}
					{#if description}
						<span data-slot="description" class={slots.description({ class: ui?.description })}>
							{description}
						</span>
					{/if}
					{#if children}
						{@render children()}
					{/if}
				</div>
			</div>

			<div class="flex shrink-0 items-center gap-2">
				{#if actions}
					<div data-slot="actions" class={slots.actions({ class: ui?.actions })}>
						{@render actions()}
					</div>
				{:else if href}
					<div data-slot="actions" class={slots.actions({ class: ui?.actions })}>
						<a
							{href}
							class="inline-flex items-center gap-1 rounded-md px-2.5 py-1 text-xs font-semibold transition-colors {variant ===
							'solid'
								? color === 'warning'
									? 'bg-neutral-950/15 text-neutral-950 hover:bg-neutral-950/25'
									: 'bg-neutral-950/30 text-white hover:bg-neutral-950/45'
								: 'bg-neutral-900/10 hover:bg-neutral-900/15 dark:bg-white/10 dark:hover:bg-white/20'}"
						>
							<span>{actionLabel}</span>
							<Icon name="arrow-right" size="xs" />
						</a>
					</div>
				{/if}

				{#if closable}
					<button
						type="button"
						data-slot="close"
						onclick={handleClose}
						aria-label="Dismiss banner"
						class={slots.close({ class: ui?.close })}
					>
						<Icon name="cross" size="xs" />
					</button>
				{/if}
			</div>
		</div>
	</div>
{/if}
