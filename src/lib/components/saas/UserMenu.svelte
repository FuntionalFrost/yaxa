<script module lang="ts">
	import { cn } from '#lib/utils/cn.js';
	import type { AuthUserContext } from '#lib/site/context.js';

	export interface UserMenuSlots {
		root?: string;
		trigger?: string;
		info?: string;
		name?: string;
		email?: string;
		content?: string;
		item?: string;
		separator?: string;
	}

	export interface UserMenuProps {
		user?: AuthUserContext | null;
		tier?: string;
		dashboardUrl?: string;
		settingsUrl?: string;
		billingUrl?: string;
		ui?: UserMenuSlots;
		class?: string;
		onsignout?: () => void | Promise<void>;
	}
</script>

<script lang="ts">
	import Avatar from '../elements/Avatar.svelte';
	import Badge from '../elements/Badge.svelte';
	import Icon from '../elements/Icon.svelte';
	import DropdownMenu, { type MenuItem } from '../navigation/DropdownMenu.svelte';
	import { useYaxa } from '#lib/site/context.js';
	import { useComponentUi, mergeUi } from '#lib/theme/ui-config.js';

	let {
		user: propUser,
		tier = 'Free',
		dashboardUrl = '/dashboard',
		settingsUrl = '/settings',
		billingUrl = '/billing',
		ui: localUi,
		class: className = '',
		onsignout
	}: UserMenuProps = $props();

	const getGlobalUi = useComponentUi('userMenu');
	let ui = $derived(mergeUi(getGlobalUi(), localUi));

	const yaxa = useYaxa();

	const currentUser = $derived(
		propUser !== undefined
			? propUser
			: yaxa.user || {
					name: 'Solo Developer',
					email: 'dev@yaxa.dev',
					image: null,
					tier
				}
	);

	const initials = $derived.by(() => {
		const name = currentUser?.name || currentUser?.email || 'U';
		return name
			.split(' ')
			.map((n: string) => n[0])
			.join('')
			.toUpperCase()
			.slice(0, 2);
	});

	const menuItems: MenuItem[] = $derived([
		{
			id: 'dashboard',
			label: 'Dashboard',
			icon: 'home',
			onSelect: () => {
				if (typeof window !== 'undefined') window.location.href = dashboardUrl;
			}
		},
		{
			id: 'settings',
			label: 'Settings',
			icon: 'settings',
			onSelect: () => {
				if (typeof window !== 'undefined') window.location.href = settingsUrl;
			}
		},
		{
			id: 'billing',
			label: 'Billing & Plan',
			icon: 'credit-card',
			onSelect: () => {
				if (typeof window !== 'undefined') window.location.href = billingUrl;
			}
		},
		{
			id: 'sep',
			label: '',
			separator: true
		},
		{
			id: 'logout',
			label: 'Sign Out',
			icon: 'log-out',
			destructive: true,
			onSelect: async () => {
				if (onsignout) {
					await onsignout();
				} else if (typeof window !== 'undefined') {
					window.location.href = '/login';
				}
			}
		}
	]);
</script>

{#snippet customTrigger()}
	<span
		class="group flex items-center gap-3 rounded-full p-1 transition-all hover:bg-zinc-100 focus:outline-hidden focus-visible:ring-2 focus-visible:ring-primary-500 dark:hover:bg-zinc-800"
	>
		<Avatar
			src={currentUser?.image || undefined}
			alt={currentUser?.name || 'User'}
			fallback={initials}
			size="sm"
			class="border border-zinc-200 shadow-xs dark:border-zinc-700"
		/>
		<span data-slot="info" class={cn('hidden text-left sm:block', ui?.info)}>
			<span class="flex items-center gap-2">
				<span
					data-slot="name"
					class={cn('text-xs font-semibold text-zinc-900 dark:text-zinc-100', ui?.name)}
				>
					{currentUser?.name || 'User'}
				</span>
				<Badge color="primary" variant="subtle" size="xs">
					{tier.toUpperCase()}
				</Badge>
			</span>
			<span
				data-slot="email"
				class={cn(
					'block max-w-[140px] truncate text-[11px] text-zinc-500 dark:text-zinc-400',
					ui?.email
				)}
			>
				{currentUser?.email || ''}
			</span>
		</span>
		<Icon
			name="chevron-down"
			class="hidden h-3.5 w-3.5 text-zinc-400 transition-transform group-hover:text-zinc-600 sm:block dark:group-hover:text-zinc-200"
		/>
	</span>
{/snippet}

<div data-slot="root" class={cn('relative inline-flex items-center', className, ui?.root)}>
	<DropdownMenu
		items={menuItems}
		trigger={customTrigger}
		ui={{
			trigger: ui?.trigger,
			content: ui?.content,
			item: ui?.item,
			separator: ui?.separator
		}}
	/>
</div>
