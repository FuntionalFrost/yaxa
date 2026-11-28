<script module lang="ts">
	import { tv, cn, type VariantProps } from '#lib/utils/cn.js';
	import type { IconSource } from '../elements/Icon.svelte';

	export interface NotificationItem {
		id: string;
		title: string;
		description?: string;
		timestamp?: string;
		read?: boolean;
		icon?: IconSource;
		href?: string;
	}

	export const notificationCenterVariants = tv({
		base: 'inline-flex'
	});

	export interface NotificationCenterSlots {
		root?: string;
		trigger?: string;
		content?: string;
		header?: string;
		title?: string;
		badge?: string;
		markAllButton?: string;
		list?: string;
		empty?: string;
		item?: string;
		itemIcon?: string;
		itemTitle?: string;
		itemDescription?: string;
	}

	export type NotificationCenterProps = VariantProps<typeof notificationCenterVariants> & {
		notifications?: NotificationItem[];
		unreadCount?: number;
		onmarkallread?: () => void;
		onselect?: (notification: NotificationItem) => void;
		ui?: NotificationCenterSlots;
		class?: string;
	};
</script>

<script lang="ts">
	import { Popover } from 'bits-ui';
	import Icon from '../elements/Icon.svelte';
	import Chip from '../elements/Chip.svelte';
	import { useComponentUi, mergeUi } from '#lib/theme/ui-config.js';

	let {
		notifications = [],
		unreadCount,
		onmarkallread,
		onselect,
		ui: localUi,
		class: className = ''
	}: NotificationCenterProps = $props();

	const getGlobalUi = useComponentUi('notificationCenter');
	let ui = $derived(mergeUi(getGlobalUi(), localUi));

	let open = $state(false);

	let calculatedUnread = $derived(
		unreadCount !== undefined ? unreadCount : notifications.filter((n) => !n.read).length
	);

	function handleItemClick(notif: NotificationItem) {
		open = false;
		onselect?.(notif);
	}

	function handleMarkAllRead() {
		onmarkallread?.();
	}
</script>

<div data-slot="root" class={cn(notificationCenterVariants({ class: className }), ui?.root)}>
	<Popover.Root bind:open>
		<Popover.Trigger
			data-slot="trigger"
			class={cn(
				'relative flex h-9 w-9 items-center justify-center rounded-xl border border-neutral-200 bg-white text-neutral-600 shadow-xs transition-colors hover:bg-neutral-50 focus:outline-none dark:border-neutral-800 dark:bg-neutral-900 dark:text-neutral-300 dark:hover:bg-neutral-800/60',
				ui?.trigger
			)}
			aria-label="Notifications"
		>
			<Icon name="bell" size="sm" />
			{#if calculatedUnread > 0}
				<Chip
					text={calculatedUnread > 99 ? '99+' : calculatedUnread}
					color="error"
					size="xs"
					position="top-right"
				/>
			{/if}
		</Popover.Trigger>

		<Popover.Portal>
			<Popover.Content
				sideOffset={6}
				collisionPadding={8}
				align="end"
				data-slot="content"
				class={cn(
					'data-[state=open]:animate-in data-[state=closed]:animate-out data-[state=closed]:fade-out-0 data-[state=open]:fade-in-0 data-[state=closed]:zoom-out-95 data-[state=open]:zoom-in-95 z-50 w-80 max-w-[calc(100vw-1rem)] overflow-hidden rounded-2xl border border-neutral-200 bg-white shadow-2xl dark:border-neutral-800 dark:bg-neutral-900',
					ui?.content
				)}
			>
				<!-- Header -->
				<div
					data-slot="header"
					class={cn(
						'flex items-center justify-between border-b border-neutral-100 px-4 py-3 dark:border-neutral-800',
						ui?.header
					)}
				>
					<div class="flex items-center gap-2">
						<span
							data-slot="title"
							class={cn('text-sm font-bold text-neutral-900 dark:text-white', ui?.title)}
						>
							Notifications
						</span>
						{#if calculatedUnread > 0}
							<span
								data-slot="badge"
								class={cn(
									'rounded-full bg-primary-100 px-2 py-0.5 text-[10px] font-bold text-primary-700 dark:bg-primary-950 dark:text-primary-300',
									ui?.badge
								)}
							>
								{calculatedUnread} unread
							</span>
						{/if}
					</div>

					{#if onmarkallread && calculatedUnread > 0}
						<button
							type="button"
							data-slot="markAllButton"
							onclick={handleMarkAllRead}
							class={cn(
								'text-[11px] font-medium text-primary-600 hover:text-primary-700 dark:text-primary-400 dark:hover:text-primary-300',
								ui?.markAllButton
							)}
						>
							Mark all read
						</button>
					{/if}
				</div>

				<!-- Notifications List -->
				<div
					data-slot="list"
					class={cn(
						'max-h-80 divide-y divide-neutral-100 overflow-y-auto dark:divide-neutral-800/60',
						ui?.list
					)}
				>
					{#if notifications.length === 0}
						<div
							data-slot="empty"
							class={cn(
								'py-8 text-center text-xs text-neutral-400 dark:text-neutral-500',
								ui?.empty
							)}
						>
							<Icon
								name="bell"
								size="md"
								class="mx-auto mb-2 text-neutral-300 dark:text-neutral-600"
							/>
							No notifications at this time
						</div>
					{:else}
						{#each notifications as notif (notif.id)}
							<button
								type="button"
								data-slot="item"
								onclick={() => handleItemClick(notif)}
								class={cn(
									'flex w-full items-start gap-3 p-3.5 text-left transition-colors hover:bg-neutral-50 dark:hover:bg-neutral-800/40',
									!notif.read ? 'bg-primary-50/40 dark:bg-primary-950/20' : '',
									ui?.item
								)}
							>
								<div
									data-slot="itemIcon"
									class={cn(
										'flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-neutral-100 text-neutral-500 dark:bg-neutral-800 dark:text-neutral-400',
										ui?.itemIcon
									)}
								>
									<Icon name={notif.icon || 'bell'} size="xs" />
								</div>

								<div class="min-w-0 flex-1">
									<div class="flex items-center justify-between gap-1">
										<span
											data-slot="itemTitle"
											class={cn(
												'truncate text-xs font-semibold text-neutral-900 dark:text-white',
												!notif.read ? 'font-bold' : '',
												ui?.itemTitle
											)}
										>
											{notif.title}
										</span>
										{#if notif.timestamp}
											<time class="shrink-0 text-[10px] text-neutral-400">
												{notif.timestamp}
											</time>
										{/if}
									</div>

									{#if notif.description}
										<p
											data-slot="itemDescription"
											class={cn(
												'mt-0.5 line-clamp-2 text-xs text-neutral-500 dark:text-neutral-400',
												ui?.itemDescription
											)}
										>
											{notif.description}
										</p>
									{/if}
								</div>
							</button>
						{/each}
					{/if}
				</div>
			</Popover.Content>
		</Popover.Portal>
	</Popover.Root>
</div>
