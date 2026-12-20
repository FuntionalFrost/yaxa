<script module lang="ts">
	import { tv, cn, type VariantProps } from '#lib/utils/cn.js';
	import type { IconSource } from '../elements/Icon.svelte';

	export const navigationMenuVariants = tv({
		slots: {
			root: 'relative z-20 flex max-w-max flex-1 items-center justify-center',
			list: 'group flex flex-1 list-none items-center justify-center gap-1',
			item: 'relative',
			trigger:
				'group inline-flex h-9 w-max items-center justify-center gap-1.5 rounded-lg px-3 py-2 text-sm font-medium text-neutral-700 transition-colors hover:bg-neutral-100 hover:text-neutral-900 focus-visible:ring-2 focus-visible:ring-[var(--yaxa-ring)] focus-visible:outline-none disabled:pointer-events-none disabled:opacity-50 data-[state=open]:bg-neutral-100 dark:text-neutral-300 dark:hover:bg-neutral-800/80 dark:hover:text-white dark:data-[state=open]:bg-neutral-800/80',
			link: 'inline-flex h-9 w-max items-center justify-center gap-1.5 rounded-lg px-3 py-2 text-sm font-medium text-neutral-700 transition-colors hover:bg-neutral-100 hover:text-neutral-900 focus-visible:ring-2 focus-visible:ring-[var(--yaxa-ring)] focus-visible:outline-none dark:text-neutral-300 dark:hover:bg-neutral-800/80 dark:hover:text-white',
			content:
				'top-0 left-0 w-full p-3 md:w-auto data-[motion^=from-]:animate-in data-[motion^=to-]:animate-out data-[motion^=from-]:fade-in data-[motion^=to-]:fade-out',
			subLink:
				'block select-none space-y-1 rounded-lg p-3 leading-none no-underline transition-colors outline-none hover:bg-neutral-100 focus-visible:ring-2 focus-visible:ring-[var(--yaxa-ring)] dark:hover:bg-neutral-800/70',
			subTitle:
				'flex items-center gap-2 text-sm font-semibold leading-none text-neutral-900 dark:text-white',
			subDescription: 'line-clamp-2 text-xs leading-snug text-neutral-500 dark:text-neutral-400',
			viewport:
				'relative mt-2 h-[var(--bits-navigation-menu-viewport-height)] w-full overflow-hidden rounded-xl border border-neutral-200/80 bg-white/95 shadow-xl backdrop-blur-md transition-[width,height] duration-200 md:w-[var(--bits-navigation-menu-viewport-width)] dark:border-neutral-800/80 dark:bg-neutral-900/95'
		},
		variants: {
			orientation: {
				horizontal: {
					list: 'flex-row'
				},
				vertical: {
					root: 'flex-col items-stretch max-w-full',
					list: 'flex-col items-stretch'
				}
			}
		},
		defaultVariants: {
			orientation: 'horizontal'
		}
	});

	export type NavigationMenuVariants = VariantProps<typeof navigationMenuVariants>;
	export type NavigationMenuSlots = keyof typeof navigationMenuVariants.slots;

	export interface NavigationMenuChild {
		label: string;
		href: string;
		description?: string;
		icon?: IconSource;
		badge?: string;
		external?: boolean;
	}

	export interface NavigationMenuItem {
		id?: string;
		label: string;
		href?: string;
		icon?: IconSource;
		badge?: string;
		external?: boolean;
		children?: NavigationMenuChild[];
	}

	export interface NavigationMenuProps {
		/** Top-level navigation items (leaf links or dropdown mega-menu groups). */
		items: NavigationMenuItem[];
		/** Layout orientation (`horizontal` or `vertical`). */
		orientation?: NavigationMenuVariants['orientation'];
		/** Accessible label for the `<nav>` landmark. */
		ariaLabel?: string;
		/** Granular slot class overrides. */
		ui?: Partial<Record<NavigationMenuSlots, string>>;
		/** Additional root classes. */
		class?: string;
	}
</script>

<script lang="ts">
	import { NavigationMenu } from 'bits-ui';
	import Icon from '../elements/Icon.svelte';
	import Badge from '../elements/Badge.svelte';
	import { useComponentUi, mergeUi } from '#lib/theme/ui-config.js';

	let {
		items = [],
		orientation = 'horizontal',
		ariaLabel = 'Main navigation',
		ui: localUi,
		class: className = ''
	}: NavigationMenuProps = $props();

	const getGlobalUi = useComponentUi('navigationMenu');
	let ui = $derived(mergeUi(getGlobalUi(), localUi));
	let styles = $derived(navigationMenuVariants({ orientation }));
</script>

<NavigationMenu.Root
	aria-label={ariaLabel}
	orientation={orientation ?? 'horizontal'}
	data-slot="root"
	class={cn(styles.root(), className, ui?.root)}
>
	<NavigationMenu.List data-slot="list" class={cn(styles.list(), ui?.list)}>
		{#each items as item, i (item.id ?? item.label ?? i)}
			<NavigationMenu.Item
				value={item.id ?? item.label ?? String(i)}
				data-slot="item"
				class={cn(styles.item(), ui?.item)}
			>
				{#if item.children && item.children.length > 0}
					<NavigationMenu.Trigger data-slot="trigger" class={cn(styles.trigger(), ui?.trigger)}>
						{#if item.icon}
							<Icon name={item.icon} size="xs" />
						{/if}
						<span>{item.label}</span>
						{#if item.badge}
							<Badge size="xs" variant="soft" color="primary">{item.badge}</Badge>
						{/if}
						<Icon
							name="chevron-down"
							size="xs"
							class="transition-transform duration-200 group-data-[state=open]:rotate-180"
						/>
					</NavigationMenu.Trigger>

					<NavigationMenu.Content data-slot="content" class={cn(styles.content(), ui?.content)}>
						<ul
							class={cn(
								'grid gap-2',
								item.children.length > 2 ? 'w-105 md:w-135 md:grid-cols-2' : 'w-70'
							)}
						>
							{#each item.children as child, j (child.href ?? child.label ?? j)}
								<li>
									<NavigationMenu.Link
										href={child.href}
										target={child.external ? '_blank' : undefined}
										rel={child.external ? 'noopener noreferrer' : undefined}
										data-slot="subLink"
										class={cn(styles.subLink(), ui?.subLink)}
									>
										<div data-slot="subTitle" class={cn(styles.subTitle(), ui?.subTitle)}>
											{#if child.icon}
												<Icon name={child.icon} size="xs" class="shrink-0 text-primary-500" />
											{/if}
											<span>{child.label}</span>
											{#if child.badge}
												<Badge size="xs" variant="soft" color="primary">{child.badge}</Badge>
											{/if}
										</div>
										{#if child.description}
											<p
												data-slot="subDescription"
												class={cn(styles.subDescription(), ui?.subDescription)}
											>
												{child.description}
											</p>
										{/if}
									</NavigationMenu.Link>
								</li>
							{/each}
						</ul>
					</NavigationMenu.Content>
				{:else}
					<NavigationMenu.Link
						href={item.href ?? '#'}
						target={item.external ? '_blank' : undefined}
						rel={item.external ? 'noopener noreferrer' : undefined}
						data-slot="link"
						class={cn(styles.link(), ui?.link)}
					>
						{#if item.icon}
							<Icon name={item.icon} size="xs" />
						{/if}
						<span>{item.label}</span>
						{#if item.badge}
							<Badge size="xs" variant="soft" color="primary">{item.badge}</Badge>
						{/if}
					</NavigationMenu.Link>
				{/if}
			</NavigationMenu.Item>
		{/each}
	</NavigationMenu.List>

	<div class="absolute top-full left-0 flex w-full justify-center perspective-[2000px]">
		<NavigationMenu.Viewport data-slot="viewport" class={cn(styles.viewport(), ui?.viewport)} />
	</div>
</NavigationMenu.Root>
