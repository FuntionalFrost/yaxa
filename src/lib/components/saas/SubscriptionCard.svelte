<script module lang="ts">
	import { cn } from '#lib/utils/cn.js';
	import type { SubscriptionStatus } from '../../server/db/types';

	export interface SubscriptionCardSlots {
		root?: string;
		header?: string;
		title?: string;
		subtitle?: string;
		actions?: string;
		divider?: string;
		details?: string;
		detailItem?: string;
	}

	export interface SubscriptionCardProps {
		tierName?: string;
		status?: SubscriptionStatus;
		interval?: 'month' | 'year';
		amount?: number;
		currentPeriodEnd?: Date | string | null;
		cancelAtPeriodEnd?: boolean;
		customerId?: string;
		ui?: SubscriptionCardSlots;
		class?: string;
		onmanage?: () => void | Promise<void>;
		onupgrade?: () => void;
	}
</script>

<script lang="ts">
	import Card from '../layout/Card.svelte';
	import Badge from '../elements/Badge.svelte';
	import Button from '../elements/Button.svelte';
	import Icon from '../elements/Icon.svelte';
	import { useComponentUi, mergeUi } from '#lib/theme/ui-config.js';

	let {
		tierName = 'Pro Plan',
		status = 'active',
		interval = 'month',
		amount = 29,
		currentPeriodEnd = new Date(Date.now() + 30 * 24 * 60 * 60 * 1000),
		cancelAtPeriodEnd = false,
		customerId,
		ui: localUi,
		class: className = '',
		onmanage,
		onupgrade
	}: SubscriptionCardProps = $props();

	const getGlobalUi = useComponentUi('subscriptionCard');
	let ui = $derived(mergeUi(getGlobalUi(), localUi));

	let isOpeningPortal = $state(false);

	const formattedDate = $derived.by(() => {
		if (!currentPeriodEnd) return null;
		const d = typeof currentPeriodEnd === 'string' ? new Date(currentPeriodEnd) : currentPeriodEnd;
		return d.toLocaleDateString(undefined, {
			year: 'numeric',
			month: 'short',
			day: 'numeric'
		});
	});

	const statusColor = $derived.by(() => {
		switch (status) {
			case 'active':
				return 'success';
			case 'trialing':
				return 'info';
			case 'past_due':
			case 'unpaid':
				return 'warning';
			case 'canceled':
			default:
				return 'neutral';
		}
	});

	async function handleManageBilling() {
		if (onmanage) {
			isOpeningPortal = true;
			try {
				await onmanage();
			} finally {
				isOpeningPortal = false;
			}
			return;
		}

		if (!customerId) return;

		isOpeningPortal = true;
		try {
			const res = await fetch('/api/billing/portal', {
				method: 'POST',
				headers: { 'Content-Type': 'application/json' },
				body: JSON.stringify({ customerId })
			});
			const data = await res.json();
			if (data.url && typeof window !== 'undefined') {
				window.location.href = data.url;
			}
		} catch (err) {
			console.error('Portal error:', err);
		} finally {
			isOpeningPortal = false;
		}
	}
</script>

<Card
	class={cn(
		'space-y-6 border-zinc-200 p-6 shadow-md sm:p-7 dark:border-zinc-800',
		className,
		ui?.root
	)}
>
	<div
		data-slot="header"
		class={cn('flex flex-col justify-between gap-4 sm:flex-row sm:items-center', ui?.header)}
	>
		<div class="space-y-1">
			<div class="flex items-center gap-3">
				<h3
					data-slot="title"
					class={cn('text-xl font-bold text-zinc-900 dark:text-zinc-100', ui?.title)}
				>
					{tierName}
				</h3>
				<Badge color={statusColor} variant="subtle" size="sm" class="font-semibold uppercase">
					{status}
				</Badge>
			</div>
			<p data-slot="subtitle" class={cn('text-sm text-zinc-600 dark:text-zinc-400', ui?.subtitle)}>
				${amount}/{interval === 'year' ? 'yr' : 'mo'} · Billed {interval === 'year'
					? 'annually'
					: 'monthly'}
			</p>
		</div>

		<div data-slot="actions" class={cn('flex flex-wrap items-center gap-2', ui?.actions)}>
			{#if onupgrade}
				<Button variant="outline" size="sm" onclick={onupgrade}>Change Plan</Button>
			{/if}
			<Button
				variant="solid"
				color="primary"
				size="sm"
				class="gap-1.5 font-medium"
				loading={isOpeningPortal}
				onclick={handleManageBilling}
			>
				<Icon name="credit-card" class="h-3.5 w-3.5" />
				<span>Manage Subscription</span>
			</Button>
		</div>
	</div>

	<hr data-slot="divider" class={cn('border-zinc-200 dark:border-zinc-800', ui?.divider)} />

	<div data-slot="details" class={cn('grid grid-cols-1 gap-4 text-xs sm:grid-cols-3', ui?.details)}>
		<div data-slot="detailItem" class={cn('space-y-1', ui?.detailItem)}>
			<span class="font-medium text-zinc-600 dark:text-zinc-400">Renewal Date</span>
			<p class="font-semibold text-zinc-800 dark:text-zinc-200">
				{#if cancelAtPeriodEnd}
					Expires on {formattedDate}
				{:else if formattedDate}
					Renews on {formattedDate}
				{:else}
					N/A
				{/if}
			</p>
		</div>

		<div data-slot="detailItem" class={cn('space-y-1', ui?.detailItem)}>
			<span class="font-medium text-zinc-600 dark:text-zinc-400">Payment Provider</span>
			<p class="flex items-center gap-1.5 font-semibold text-zinc-800 dark:text-zinc-200">
				<span class="inline-block h-2 w-2 rounded-full bg-emerald-500"></span>
				Polar.sh Merchant of Record
			</p>
		</div>

		<div data-slot="detailItem" class={cn('space-y-1', ui?.detailItem)}>
			<span class="font-medium text-zinc-600 dark:text-zinc-400">Auto-Renew</span>
			<p
				class={cn(
					'font-semibold',
					cancelAtPeriodEnd
						? 'text-amber-700 dark:text-amber-400'
						: 'text-emerald-700 dark:text-emerald-400'
				)}
			>
				{cancelAtPeriodEnd ? 'Disabled (Cancels at end of cycle)' : 'Active (Automatic renewal)'}
			</p>
		</div>
	</div>
</Card>
