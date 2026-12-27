<script module lang="ts">
	import { cn } from '#lib/utils/cn.js';
	import type { PricingTier } from '../../server/db/types';

	export interface PricingTableSlots {
		root?: string;
		toggleWrapper?: string;
		toggleGroup?: string;
		toggleOption?: string;
		grid?: string;
	}

	export interface PricingTableProps {
		tiers?: PricingTier[];
		yearlyDiscount?: number;
		defaultInterval?: 'month' | 'year';
		ui?: PricingTableSlots;
		class?: string;
		oncheckout?: (tier: PricingTier, interval: 'month' | 'year') => void | Promise<void>;
	}
</script>

<script lang="ts">
	import PricingCard from './PricingCard.svelte';
	import Badge from '../elements/Badge.svelte';
	import { useComponentUi, mergeUi } from '#lib/theme/ui-config.js';

	const DEFAULT_TIERS: PricingTier[] = [
		{
			id: 'free',
			name: 'Starter',
			description: 'Perfect for side projects and getting started.',
			priceMonthly: 0,
			priceYearly: 0,
			popular: false,
			buttonText: 'Get Started',
			features: [
				'Up to 3 projects',
				'Community support',
				'Basic analytics',
				{ name: 'Custom domains', included: false },
				{ name: 'Priority support', included: false }
			]
		},
		{
			id: 'pro',
			name: 'Pro',
			description: 'Everything you need to launch and scale in production.',
			priceMonthly: 29,
			priceYearly: 24,
			popular: true,
			badge: 'Recommended',
			buttonText: 'Start 14-Day Free Trial',
			features: [
				'Unlimited projects',
				'Custom domains & SSL',
				'Automated SEO suite',
				'Automated billing & webhooks',
				'Multi-tenant authentication',
				'Priority email support'
			]
		},
		{
			id: 'team',
			name: 'Team',
			description: 'Collaborate with unlimited team members and clients.',
			priceMonthly: 79,
			priceYearly: 65,
			popular: false,
			buttonText: 'Subscribe to Team',
			features: [
				'Everything in Pro',
				'Unlimited team members',
				'Multi-workspace switching',
				'Dedicated database replica',
				'99.9% uptime SLA',
				'Dedicated onboarding support'
			]
		}
	];

	let {
		tiers = DEFAULT_TIERS,
		yearlyDiscount = 20,
		defaultInterval = 'month',
		ui: localUi,
		class: className = '',
		oncheckout
	}: PricingTableProps = $props();

	const getGlobalUi = useComponentUi('pricingTable');
	let ui = $derived(mergeUi(getGlobalUi(), localUi));

	let customInterval = $state<'month' | 'year' | null>(null);
	let interval = $derived(customInterval ?? defaultInterval);
</script>

<div data-slot="root" class={cn('space-y-10', className, ui?.root)}>
	<!-- Billing Cycle Toggle -->
	<div
		data-slot="toggleWrapper"
		class={cn('flex flex-col items-center justify-center gap-3 text-center', ui?.toggleWrapper)}
	>
		<div
			data-slot="toggleGroup"
			class={cn(
				'inline-flex items-center rounded-full border border-zinc-200 bg-zinc-100 p-1 dark:border-zinc-700 dark:bg-zinc-800/80',
				ui?.toggleGroup
			)}
		>
			<button
				type="button"
				data-slot="toggleOption"
				class={cn(
					'rounded-full px-4 py-1.5 text-xs font-semibold transition-all',
					interval === 'month'
						? 'bg-white text-zinc-900 shadow-xs dark:bg-zinc-900 dark:text-zinc-50'
						: 'text-zinc-600 hover:text-zinc-900 dark:text-zinc-400 dark:hover:text-zinc-200',
					ui?.toggleOption
				)}
				onclick={() => {
					customInterval = 'month';
				}}
			>
				Monthly billing
			</button>
			<button
				type="button"
				data-slot="toggleOption"
				class={cn(
					'flex items-center gap-1.5 rounded-full px-4 py-1.5 text-xs font-semibold transition-all',
					interval === 'year'
						? 'bg-white text-zinc-900 shadow-xs dark:bg-zinc-900 dark:text-zinc-50'
						: 'text-zinc-600 hover:text-zinc-900 dark:text-zinc-400 dark:hover:text-zinc-200',
					ui?.toggleOption
				)}
				onclick={() => {
					customInterval = 'year';
				}}
			>
				<span>Annual billing</span>
				{#if yearlyDiscount > 0}
					<Badge color="success" variant="solid" size="xs" class="px-1.5 py-0.5 text-[10px]">
						-{yearlyDiscount}%
					</Badge>
				{/if}
			</button>
		</div>
	</div>

	<!-- Pricing Grid -->
	<div
		data-slot="grid"
		class={cn('grid grid-cols-1 items-stretch gap-8 md:grid-cols-2 lg:grid-cols-3', ui?.grid)}
	>
		{#each tiers as tier, i (tier.name ?? i)}
			{const currentPrice = $derived(interval === 'year' ? tier.priceYearly : tier.priceMonthly)}
			{const currentProductId = $derived(
				interval === 'year' ? tier.productIdYearly : tier.productIdMonthly
			)}
			<PricingCard
				name={tier.name}
				description={tier.description}
				price={currentPrice}
				{interval}
				{yearlyDiscount}
				features={tier.features}
				popular={tier.popular}
				badge={tier.badge}
				buttonText={tier.buttonText}
				productId={currentProductId}
				oncheckout={() => {
					if (oncheckout) return oncheckout(tier, interval);
				}}
			/>
		{/each}
	</div>
</div>
