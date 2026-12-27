<script lang="ts">
	import { fromAction } from 'svelte/attachments';
	import DocHeader from '../_components/DocHeader.svelte';
	import DocSandbox from '../_components/DocSandbox.svelte';
	import DocPropsTable from '../_components/DocPropsTable.svelte';
	import Modal from '#lib/components/overlays/Modal.svelte';
	import Drawer from '#lib/components/overlays/Drawer.svelte';
	import Slideover from '#lib/components/overlays/Slideover.svelte';
	import Tooltip from '#lib/components/overlays/Tooltip.svelte';
	import DropdownMenu, { type MenuItem } from '#lib/components/navigation/DropdownMenu.svelte';
	import Alert from '#lib/components/overlays/Alert.svelte';
	import ActionBar from '#lib/components/overlays/ActionBar.svelte';
	import Banner from '#lib/components/overlays/Banner.svelte';
	import Tour, { type TourStep } from '#lib/components/overlays/Tour.svelte';
	import DataTable, { type Column } from '#lib/components/elements/DataTable.svelte';
	import Button from '#lib/components/elements/Button.svelte';
	import Badge from '#lib/components/elements/Badge.svelte';
	import Icon from '#lib/components/elements/Icon.svelte';
	import Input from '#lib/components/forms/Input.svelte';
	import { useToast } from '#lib/composables/useToast.svelte.js';

	import Popover from '#lib/components/overlays/Popover.svelte';
	import Accordion, { type AccordionItem } from '#lib/components/overlays/Accordion.svelte';
	import ContextMenu, { type ContextMenuItem } from '#lib/components/overlays/ContextMenu.svelte';
	import Breadcrumb, {
		type BreadcrumbItem as NavBreadcrumbItem
	} from '#lib/components/navigation/Breadcrumb.svelte';
	import Pagination from '#lib/components/navigation/Pagination.svelte';
	import Tabs from '#lib/components/navigation/Tabs.svelte';
	import NavigationMenu, {
		type NavigationMenuItem
	} from '#lib/components/navigation/NavigationMenu.svelte';
	import { useLocale, useRtl } from '#lib/composables/useLocale.svelte.js';
	import { useInfiniteScroll } from '#lib/composables/useInfiniteScroll.svelte.js';

	const navMenuItems: NavigationMenuItem[] = [
		{
			id: 'components',
			label: 'Components',
			icon: 'layers',
			children: [
				{
					label: 'Buttons & Elements',
					href: '/docs/comp-buttons',
					description: 'Buttons, badges, avatars, and core visual primitives.',
					icon: 'sparkles'
				},
				{
					label: 'Forms & Inputs',
					href: '/docs/comp-forms',
					description: 'Accessible inputs, selects, date pickers, and tag inputs.',
					icon: 'sliders-horizontal',
					badge: 'Updated'
				},
				{
					label: 'Overlays & Navigation',
					href: '/docs/comp-overlays',
					description: 'Modals, drawers, context menus, and mega-menus.',
					icon: 'panel-top'
				}
			]
		},
		{
			id: 'themes',
			label: 'Themes',
			href: '/theme',
			icon: 'palette'
		},
		{
			id: 'docs',
			label: 'Docs',
			href: '/docs/intro',
			icon: 'book-open'
		}
	];

	const navMenuCode = `<NavigationMenu
  ariaLabel="Component demo navigation"
  items={[
    {
      label: 'Components',
      children: [
        { label: 'Buttons & Elements', href: '/docs/comp-buttons', description: 'Core primitives.' },
        { label: 'Forms & Inputs', href: '/docs/comp-forms', description: 'Accessible form controls.' }
      ]
    },
    { label: 'Themes', href: '/theme' }
  ]}
/>`;

	let modalOpen = $state(false);
	let slideoverOpen = $state(false);
	let drawerOpen = $state(false);
	let popoverOpen = $state(false);
	let currentPage = $state(2);
	let tableSearch = $state('');
	let selectedTableRows = $state<typeof demoTableData>([]);
	let bannerColor = $state<'primary' | 'info' | 'success' | 'warning' | 'error'>('primary');
	let bannerVariant = $state<'solid' | 'subtle' | 'outline'>('solid');
	let bannerClosable = $state(true);
	let bannerOpen = $state(true);
	let tourOpen = $state(false);
	let tourStep = $state(0);

	const demoTourSteps: TourStep[] = [
		{
			id: 'banner-step',
			target: '#banner',
			badge: 'Step 1 · Banners',
			title: 'Announcement & Maintenance Banners',
			description:
				'Pin dismissible top-of-page release announcements with optional localStorage memory.',
			placement: 'bottom'
		},
		{
			id: 'table-step',
			target: '#action-bar',
			badge: 'Step 2 · Bulk Actions',
			title: 'DataTable + Floating ActionBar',
			description: 'Select rows to slide in the floating bottom ActionBar with Escape dismissal.',
			placement: 'top'
		},
		{
			id: 'finish-step',
			badge: 'Step 3 · Ready',
			title: 'Accessible Keyboard Navigation',
			description:
				'Use ArrowRight, ArrowLeft, and Escape to navigate any <Tour /> or <Spotlight /> workflow.',
			placement: 'center'
		}
	];
	const toast = useToast();

	const localeRune = useLocale();
	const rtlRune = useRtl();

	// Infinite scroll demo state
	let feedItems = $state([
		'Server deployment succeeded (commit #94a82c)',
		'New paid subscriber joined Pro Plan ($49/mo)',
		'Database backup completed to Cloudflare R2',
		'SSL certificate renewed for api.yaxa.dev'
	]);

	const { infiniteScroll, isLoading: isFeedLoading } = useInfiniteScroll(async () => {
		await new Promise((r) => setTimeout(r, 1000));
		feedItems = [
			...feedItems,
			`Audit log event #${feedItems.length + 1}: Auth token refreshed`,
			`Audit log event #${feedItems.length + 2}: Webhook payload processed`
		];
		toast.success('Loaded more events via Infinite Scroll');
	});

	const demoTableData = [
		{
			id: '1',
			name: 'Button.svelte',
			category: 'Elements',
			lines: 180,
			author: 'Alex',
			status: 'Ready'
		},
		{
			id: '2',
			name: 'Modal.svelte',
			category: 'Overlays',
			lines: 140,
			author: 'Elena',
			status: 'Ready'
		},
		{
			id: '3',
			name: 'FormField.svelte',
			category: 'Forms',
			lines: 110,
			author: 'Chen',
			status: 'Ready'
		},
		{
			id: '4',
			name: 'DataTable.svelte',
			category: 'Elements',
			lines: 230,
			author: 'Sarah',
			status: 'Ready'
		},
		{
			id: '5',
			name: 'CodeBlock.svelte',
			category: 'Elements',
			lines: 195,
			author: 'Marcus',
			status: 'Ready'
		},
		{
			id: '6',
			name: 'Dropzone.svelte',
			category: 'Forms',
			lines: 210,
			author: 'David',
			status: 'Ready'
		}
	];

	const demoColumns: Column[] = [
		{
			key: 'name',
			label: 'Component Name',
			sortable: true,
			pinned: 'left',
			width: 180,
			resizable: true
		},
		{ key: 'category', label: 'Category', sortable: true, width: 130, resizable: true },
		{ key: 'lines', label: 'Lines of Code', sortable: true, width: 130, resizable: true },
		{ key: 'author', label: 'Contributor', width: 130, resizable: true },
		{ key: 'status', label: 'Release Status', width: 140 }
	];

	const dropdownItems: MenuItem[] = [
		{ id: '1', label: 'Edit Profile', icon: 'pencil' },
		{ id: '2', label: 'Documentation', icon: 'book-open' },
		{ id: '3', label: '', separator: true },
		{ id: '4', label: 'Log Out', icon: 'arrow-right-on-rectangle', destructive: true }
	];

	const contextMenuItems: ContextMenuItem[] = [
		{
			id: '1',
			label: 'Copy Link',
			icon: 'clipboard',
			shortcut: '⌘C',
			onSelect: () => toast.success('Link copied')
		},
		{ id: '2', label: 'Inspect Component', icon: 'bolt', shortcut: '⌥I' },
		{ id: '3', label: 'Duplicate', icon: 'plus' },
		{ id: '4', label: '', separator: true },
		{
			id: '5',
			label: 'Delete Row',
			icon: 'trash',
			destructive: true,
			onSelect: () => toast.error('Row deleted')
		}
	];

	const accordionItems: AccordionItem[] = [
		{
			value: 'q1',
			title: 'How does Yaxa differ from shadcn-svelte?',
			content:
				'Yaxa is a zero-boilerplate single-package library (like Nuxt UI) rather than a code-copy CLI. Everything updates cleanly via npm/pnpm with full type safety.',
			icon: 'bolt'
		},
		{
			value: 'q2',
			title: 'Does it support SvelteKit 2 & 3 and Svelte 5 Runes?',
			content:
				'Yes! 100% of Yaxa primitives are written natively with Svelte 5 runes ($state, $derived, $effect, and snippet slots) and Tailwind CSS v4.',
			icon: 'sparkles'
		},
		{
			value: 'q3',
			title: 'Are SEO tags and Open Graph images automated?',
			content:
				'Yes. Yaxa includes dynamic SVG OG image generation, automated sitemaps with XSL styling, robots.txt handlers, and Schema.org JSON-LD generation.',
			icon: 'document'
		}
	];

	const breadcrumbItems: NavBreadcrumbItem[] = [
		{ label: 'Home', href: '/', icon: 'home' },
		{ label: 'Docs', href: '/docs' },
		{ label: 'Components', href: '/docs/comp-overlays' },
		{ label: 'Overlays & Navigation' }
	];
</script>

<DocHeader
	title="Modals, Drawers, Slideovers & DataTables"
	description="Accessible dialog overlays, mobile-first bottom drawers, slideover sheets, popovers, dropdown menus, context menus, alert banners, and reactive data tables."
	badge="Overlays"
	source="src/lib/components/overlays/Modal.svelte"
	category="Components"
	importStatement={"import { Modal, Drawer, Slideover, Popover, Tooltip, Alert, Accordion } from 'yaxa-svelte';"}
/>

<div class="space-y-8">
	<!-- Modal, Slideover & Drawer Sandbox -->
	<DocSandbox title="Modals, Slideovers & Mobile-First Drawers">
		<div class="flex flex-wrap items-center justify-center gap-4">
			<Button variant="solid" color="primary" onclick={() => (modalOpen = true)}>
				<Icon name="window" class="mr-1.5 h-4 w-4" />
				Open Modal Dialog
			</Button>

			<Button variant="outline" color="neutral" onclick={() => (drawerOpen = true)}>
				<Icon name="chevron-down" class="mr-1.5 h-4 w-4" />
				Open Bottom Drawer
			</Button>

			<Button variant="outline" color="neutral" onclick={() => (slideoverOpen = true)}>
				<Icon name="bars-3-bottom-right" class="mr-1.5 h-4 w-4" />
				Open Slideover Sheet
			</Button>
		</div>
	</DocSandbox>

	<!-- Modal Component -->
	<Modal
		bind:open={modalOpen}
		title="Deploying to Production"
		description="Review configuration before promoting build to edge network."
	>
		<p class="text-xs text-zinc-600 dark:text-zinc-400">
			Your application will be built and distributed globally across 300+ edge nodes in seconds with
			automatic TLS certificates.
		</p>
		{#snippet footer()}
			<div class="flex justify-end gap-2">
				<Button variant="ghost" onclick={() => (modalOpen = false)}>Cancel</Button>
				<Button
					color="primary"
					onclick={() => {
						modalOpen = false;
						toast.success('Deploy started', 'Promoting to production');
					}}
				>
					Confirm Deploy
				</Button>
			</div>
		{/snippet}
	</Modal>

	<!-- Drawer Component (Mobile-First Bottom Sheet) -->
	<Drawer
		bind:open={drawerOpen}
		title="Quick Actions & Shortcuts"
		description="Touch-friendly bottom drawer with drag handle"
	>
		<div class="space-y-3 text-xs text-zinc-600 dark:text-zinc-400">
			<p>Quickly configure notifications, toggle dark mode, or export project metrics.</p>
			<div class="grid grid-cols-2 gap-2">
				<Button
					variant="outline"
					size="sm"
					class="w-full"
					onclick={() => {
						drawerOpen = false;
						toast.info('Exported JSON');
					}}
				>
					Export Data
				</Button>
				<Button
					variant="outline"
					size="sm"
					class="w-full"
					onclick={() => {
						drawerOpen = false;
						toast.success('Cache Purged');
					}}
				>
					Purge Edge Cache
				</Button>
			</div>
		</div>
		{#snippet footer()}
			<Button color="primary" class="w-full" onclick={() => (drawerOpen = false)}>Done</Button>
		{/snippet}
	</Drawer>

	<!-- Slideover Component -->
	<Slideover
		bind:open={slideoverOpen}
		title="Project Settings"
		description="Manage environment variables and branch deployment rules."
	>
		<div class="space-y-4 text-xs text-zinc-600 dark:text-zinc-400">
			<p>Configure custom domains, automatic SSL certificates, and CI/CD webhooks.</p>
			<div class="rounded-lg bg-zinc-100 p-3 font-mono text-[11px] dark:bg-zinc-800/60">
				VERCEL_ANALYTICS_ID=yaxa_prod_99
			</div>
		</div>
		{#snippet footer()}
			<Button color="primary" class="w-full" onclick={() => (slideoverOpen = false)}>
				Save Changes
			</Button>
		{/snippet}
	</Slideover>

	<!-- Popovers, Tooltips & Dropdowns Sandbox -->
	<DocSandbox title="Popovers, Tooltips, Dropdowns & Context Menus">
		<div class="flex flex-wrap items-center justify-center gap-4">
			<Tooltip text="Svelte 5 Runes Native">
				<Button as="span" variant="outline">Hover for Tooltip</Button>
			</Tooltip>

			<DropdownMenu items={dropdownItems}>
				{#snippet trigger()}
					<Button as="span" variant="outline">
						User Menu <Icon name="chevron-down" class="ml-1.5 h-4 w-4" />
					</Button>
				{/snippet}
			</DropdownMenu>

			<Popover bind:open={popoverOpen}>
				{#snippet trigger()}
					<Button as="span" variant="outline">
						<Icon name="adjustments-horizontal" class="mr-1.5 h-4 w-4" />
						Filters Popover
					</Button>
				{/snippet}
				<div class="w-64 space-y-3">
					<h4 class="text-xs font-bold tracking-wider text-neutral-900 uppercase dark:text-white">
						Display Settings
					</h4>
					<div class="space-y-2 text-xs">
						<label
							for="popover-compact-view"
							class="flex items-center justify-between text-neutral-600 dark:text-neutral-400"
						>
							<span>Compact view</span>
							<input
								id="popover-compact-view"
								name="compactView"
								type="checkbox"
								class="rounded accent-primary-600"
							/>
						</label>
						<label
							for="popover-show-sparklines"
							class="flex items-center justify-between text-neutral-600 dark:text-neutral-400"
						>
							<span>Show sparklines</span>
							<input
								id="popover-show-sparklines"
								name="showSparklines"
								type="checkbox"
								checked
								class="rounded accent-primary-600"
							/>
						</label>
					</div>
					<Button size="xs" color="primary" class="w-full" onclick={() => (popoverOpen = false)}>
						Apply
					</Button>
				</div>
			</Popover>

			<div class="flex flex-wrap items-center gap-2">
				<Button
					variant="solid"
					color="success"
					size="sm"
					onclick={() => toast.success('Changes Saved', 'Project settings updated live')}
				>
					Success Toast
				</Button>

				<Button
					variant="soft"
					color="error"
					size="sm"
					onclick={() =>
						toast.error('Sync Failed', {
							description: 'Unable to connect to remote repository',
							actions: [{ label: 'Retry', onClick: () => toast.info('Retrying sync...') }]
						})}
				>
					Error Toast
				</Button>

				<Button
					variant="soft"
					color="warning"
					size="sm"
					onclick={() => toast.warning('Storage Quota', '85% of team bandwidth used')}
				>
					Warning
				</Button>

				<Button
					variant="soft"
					color="primary"
					size="sm"
					onclick={() =>
						toast.promise(new Promise<string>((res) => setTimeout(() => res('v2.4.0'), 1500)), {
							loading: 'Deploying edge worker...',
							success: (version) => `Production deploy live (${version})`,
							error: 'Deploy aborted'
						})}
				>
					Promise Toast
				</Button>
			</div>
		</div>

		<!-- Context Menu Target Area -->
		<div class="mx-auto mt-6 w-full max-w-md">
			<ContextMenu items={contextMenuItems}>
				<div
					class="cursor-context-menu rounded-xl border border-dashed border-neutral-300 bg-neutral-50/50 p-6 text-center transition-all hover:bg-neutral-100/50 dark:border-neutral-700 dark:bg-neutral-900/30 dark:hover:bg-neutral-900/60"
				>
					<Icon name="cursor-arrow-rays" class="mx-auto mb-2 h-6 w-6 text-neutral-400" />
					<p class="text-xs font-semibold text-neutral-700 dark:text-neutral-300">
						Right-Click Area for Context Menu
					</p>
					<p class="text-[11px] text-neutral-600 dark:text-neutral-400">
						Includes keyboard shortcuts, item separators & actions
					</p>
				</div>
			</ContextMenu>
		</div>
	</DocSandbox>

	<!-- Accordion Collapsible Panels Sandbox -->
	<DocSandbox title="Accordion (Collapsible FAQ & Panels)">
		<div
			class="mx-auto w-full max-w-xl rounded-xl border border-neutral-200 bg-white p-4 dark:border-neutral-800 dark:bg-neutral-900/40"
		>
			<Accordion items={accordionItems} type="single" />
		</div>
	</DocSandbox>

	<!-- Navigation: Breadcrumbs & Pagination Sandbox -->
	<DocSandbox title="Breadcrumb Navigation & Pagination Controls">
		<div class="w-full space-y-6">
			<div class="flex flex-col gap-2 rounded-lg bg-neutral-50 p-3 dark:bg-neutral-800/40">
				<span
					class="text-[11px] font-bold tracking-wider text-neutral-600 uppercase dark:text-neutral-400"
				>
					Breadcrumb Trail
				</span>
				<Breadcrumb items={breadcrumbItems} separator="chevron-right" />
			</div>

			<div class="flex flex-col items-center justify-between gap-4 sm:flex-row">
				<span class="text-xs text-neutral-600 dark:text-neutral-400">
					Showing page <strong class="text-neutral-900 dark:text-white">{currentPage}</strong> of 10
				</span>
				<Pagination total={100} pageSize={10} bind:page={currentPage} />
			</div>
		</div>
	</DocSandbox>

	<!-- Navigation: Tabs Sandbox -->
	<DocSandbox title="Tabs (Segmented with Sliding Pill Indicator, Underline & Pill)">
		<div class="w-full max-w-lg space-y-6">
			<div>
				<span
					class="mb-2 block text-[11px] font-bold tracking-wider text-neutral-600 uppercase dark:text-neutral-400"
				>
					Segmented Variant (Smooth Sliding Indicator)
				</span>
				<Tabs
					items={[
						{ value: 'overview', label: 'Overview', icon: 'window' },
						{ value: 'analytics', label: 'Analytics', icon: 'bolt', badge: 'New' },
						{ value: 'settings', label: 'Settings', icon: 'adjustments-horizontal' }
					]}
				/>
			</div>

			<div>
				<span
					class="mb-2 block text-[11px] font-bold tracking-wider text-neutral-600 uppercase dark:text-neutral-400"
				>
					Underline Variant
				</span>
				<Tabs
					variant="underline"
					items={[
						{ value: 'account', label: 'Account' },
						{ value: 'billing', label: 'Billing' },
						{ value: 'team', label: 'Team Members' }
					]}
				/>
			</div>
		</div>
	</DocSandbox>

	<!-- RTL & Localization Helpers Sandbox -->
	<DocSandbox title="Localization & Right-to-Left (useLocale / useRtl)">
		<div class="w-full max-w-lg space-y-5">
			<div class="flex flex-wrap items-center justify-between gap-3">
				<div class="flex items-center gap-2">
					<span class="text-xs font-semibold text-neutral-600 dark:text-neutral-400">
						Direction:
					</span>
					<Button size="xs" variant="outline" onclick={() => rtlRune.toggle()}>
						Toggle RTL ({rtlRune.dir.toUpperCase()})
					</Button>
				</div>

				<div class="flex items-center gap-2">
					<span class="text-xs font-semibold text-neutral-600 dark:text-neutral-400">
						Language:
					</span>
					<div class="flex gap-1">
						{#each ['en', 'ar', 'de', 'fr'] as l (l)}
							<Button
								size="xs"
								variant={localeRune.locale === l ? 'solid' : 'ghost'}
								color={localeRune.locale === l ? 'primary' : 'neutral'}
								onclick={() => localeRune.setLocale(l)}
							>
								{l.toUpperCase()}
							</Button>
						{/each}
					</div>
				</div>
			</div>

			<div
				class="grid grid-cols-1 gap-3 rounded-xl bg-neutral-50 p-4 text-xs sm:grid-cols-2 dark:bg-neutral-800/40"
			>
				<div>
					<span class="text-neutral-600 dark:text-neutral-400">Formatted Price:</span>
					<p class="font-mono font-bold text-neutral-900 dark:text-white">
						{localeRune.formatCurrency(149.99, 'EUR')}
					</p>
				</div>
				<div>
					<span class="text-neutral-600 dark:text-neutral-400">Formatted Number:</span>
					<p class="font-mono font-bold text-neutral-900 dark:text-white">
						{localeRune.formatNumber(1250490)}
					</p>
				</div>
				<div>
					<span class="text-neutral-600 dark:text-neutral-400">Relative Time:</span>
					<p class="font-mono font-bold text-neutral-900 dark:text-white">
						{localeRune.formatRelativeTime(Date.now() - 3600000 * 3)}
					</p>
				</div>
				<div>
					<span class="text-neutral-600 dark:text-neutral-400">Date Display:</span>
					<p class="font-mono font-bold text-neutral-900 dark:text-white">
						{localeRune.formatDate(new Date())}
					</p>
				</div>
			</div>
		</div>
	</DocSandbox>

	<!-- Infinite Scrolling Sandbox -->
	<DocSandbox title="Infinite Scrolling (useInfiniteScroll)">
		<div class="w-full max-w-lg space-y-3">
			<p class="text-xs text-neutral-600 dark:text-neutral-400">
				Scroll inside the container below to trigger automated batch loading:
			</p>

			<div
				{@attach fromAction(infiniteScroll, () => undefined)}
				class="h-48 space-y-2 overflow-y-auto rounded-xl border border-neutral-200 bg-white p-3 dark:border-neutral-800 dark:bg-neutral-900/50"
			>
				{#each feedItems as item, i (`${i}-${item}`)}
					<div
						class="flex items-center gap-2 rounded-lg bg-neutral-50 p-2 text-xs text-neutral-700 dark:bg-neutral-800/60 dark:text-neutral-300"
					>
						<span class="h-1.5 w-1.5 rounded-full bg-primary-500"></span>
						<span>{item}</span>
					</div>
				{/each}

				{#if isFeedLoading}
					<div class="flex items-center justify-center gap-2 py-2 text-xs text-neutral-500">
						<Icon name="arrow-path" class="h-4 w-4 animate-spin text-primary-500" />
						<span>Loading more activity...</span>
					</div>
				{/if}
			</div>
		</div>
	</DocSandbox>

	<!-- Alert Banners -->
	<div class="space-y-3">
		<h3 class="text-lg font-bold text-zinc-900 dark:text-white">Alert Banners</h3>
		<div class="space-y-3">
			<Alert
				color="info"
				title="Svelte 5 Runes Support"
				description="Yaxa requires Svelte 5.0.0 or later and SvelteKit 2 & 3."
			/>
			<Alert
				color="warning"
				title="Tailwind CSS v4 Requirement"
				description="Make sure to install @tailwindcss/vite and import 'yaxa-svelte/yaxa.css' (or 'yaxa-svelte/theme.css') in your root layout."
			/>
		</div>
	</div>

	<!-- Top Announcement Banner (<Banner />) -->
	<div id="banner" class="space-y-3">
		<DocSandbox
			title="Announcement & Maintenance Bar (<Banner />)"
			description="Full-width top-of-page announcement bar with sticky positioning, semantic colors, and optional persistence."
			code={`<Banner
  color="${bannerColor}"
  variant="${bannerVariant}"
  closable={${bannerClosable}}
  title="Yaxa v2.11 Now Live"
  description="Includes AreaChart, RadarChart, Banner, and Tour/Spotlight."
  href="/docs/charts"
  actionLabel="What's New"
/>`}
			propControls={[
				{
					name: 'color',
					label: 'Color',
					type: 'select',
					options: ['primary', 'info', 'success', 'warning', 'error'],
					value: bannerColor,
					onchange: (v) => (bannerColor = v)
				},
				{
					name: 'variant',
					label: 'Variant',
					type: 'select',
					options: ['solid', 'subtle', 'outline'],
					value: bannerVariant,
					onchange: (v) => (bannerVariant = v)
				},
				{
					name: 'closable',
					label: 'Closable',
					type: 'boolean',
					value: bannerClosable,
					onchange: (v) => (bannerClosable = v)
				}
			]}
		>
			<div class="w-full space-y-3">
				{#if bannerOpen}
					<Banner
						bind:open={bannerOpen}
						color={bannerColor}
						variant={bannerVariant}
						closable={bannerClosable}
						title="Yaxa v2.11 Release"
						description="AreaChart, RadarChart, Banner, and Tour/Spotlight now ship in core."
						href="/docs/charts"
						actionLabel="View Charts"
						onclose={() =>
							toast.info('Banner dismissed', 'Use Reset Banner below to restore demo.')}
					/>
				{:else}
					<div class="flex justify-center py-2">
						<Button size="xs" variant="outline" onclick={() => (bannerOpen = true)}>
							Restore Dismissed Banner
						</Button>
					</div>
				{/if}
			</div>
		</DocSandbox>
	</div>

	<!-- Guided Onboarding Tour & Spotlight (<Tour /> / <Spotlight />) -->
	<div id="tour-spotlight" class="space-y-3">
		<DocSandbox
			title="Interactive Onboarding Tour (<Tour /> / <Spotlight />)"
			description="Highlight specific DOM elements step-by-step or center standalone onboarding walkthrough dialogs."
			code={`<Tour
  bind:open={tourOpen}
  steps={[
    { target: '#banner', title: 'Announcements', description: 'Top-of-page release bars.' },
    { target: '#action-bar', title: 'Bulk Actions', description: 'Select rows for ActionBar.' }
  ]}
  oncomplete={() => toast.success('Onboarding completed!')}
/>`}
		>
			<div class="flex flex-wrap items-center justify-center gap-3 py-2">
				<Button
					color="primary"
					icon="sparkles"
					onclick={() => {
						tourStep = 0;
						tourOpen = true;
					}}
				>
					Launch Interactive Product Tour
				</Button>
			</div>
		</DocSandbox>

		<Tour
			bind:open={tourOpen}
			bind:currentStep={tourStep}
			steps={demoTourSteps}
			oncomplete={() => toast.success('Tour Completed', 'All 3 onboarding steps finished!')}
			onskip={() => toast.info('Tour Skipped', 'Pressed Escape or closed early.')}
		/>
	</div>

	<!-- DataTable & ActionBar Sandbox -->
	<div id="action-bar" class="space-y-3">
		<h3 class="text-lg font-bold text-zinc-900 dark:text-white">
			Reactive DataTable (Pinning, Resizing, Sorting & Search)
		</h3>
		<p class="text-xs text-zinc-600 dark:text-zinc-400">
			Includes sticky column pinning (<code
				class="text-2xs rounded bg-neutral-100 px-1 py-0.5 font-mono dark:bg-neutral-800"
			>
				pinned: 'left' | 'right'
			</code>), draggable column header width resizing, search filtering, and selectable rows:
		</p>
		<div
			class="rounded-xl border border-zinc-200 bg-white p-4 dark:border-zinc-800 dark:bg-zinc-900/40"
		>
			<div class="mb-3 flex flex-wrap items-center justify-between gap-3">
				<div class="w-full max-w-xs">
					<Input bind:value={tableSearch} placeholder="Filter components..." icon="search" />
				</div>
				<Button
					size="xs"
					variant={selectedTableRows.length > 0 ? 'outline' : 'soft'}
					color="primary"
					onclick={() => {
						selectedTableRows = selectedTableRows.length > 0 ? [] : demoTableData.slice(0, 2);
					}}
				>
					{selectedTableRows.length > 0
						? 'Clear Sample Selection'
						: 'Select Sample Rows (Demo <ActionBar />)'}
				</Button>
			</div>
			<DataTable
				data={demoTableData}
				columns={demoColumns}
				searchQuery={tableSearch}
				selectable
				bind:selected={selectedTableRows}
			>
				{#snippet cell(item: (typeof demoTableData)[number], col: Column)}
					{#if col.key === 'name'}
						<span class="font-mono font-bold text-primary-600 dark:text-primary-400">
							{item.name}
						</span>
					{:else if col.key === 'status'}
						<Badge
							color={item.status === 'Ready' ? 'success' : 'warning'}
							size="xs"
							variant="subtle"
						>
							{item.status}
						</Badge>
					{:else}
						{item[col.key as keyof typeof item]}
					{/if}
				{/snippet}
			</DataTable>

			<ActionBar
				open={selectedTableRows.length > 0}
				count={selectedTableRows.length}
				onclear={() => (selectedTableRows = [])}
			>
				<Button
					size="xs"
					variant="soft"
					color="primary"
					icon="arrow-down-tray"
					onclick={() => {
						toast.success(
							'CSV Exported',
							`Exported ${selectedTableRows.length} selected component row(s).`
						);
						selectedTableRows = [];
					}}
				>
					Export CSV
				</Button>
				<Button
					size="xs"
					variant="soft"
					color="error"
					icon="trash"
					onclick={() => {
						toast.success(
							'Selection Cleared',
							`Simulated bulk action for ${selectedTableRows.length} selected row(s).`
						);
						selectedTableRows = [];
					}}
				>
					Delete Selected
				</Button>
			</ActionBar>
		</div>
	</div>

	<DocSandbox title="Mega-Menu Navigation (<NavigationMenu />)" code={navMenuCode}>
		<div class="flex min-h-[12rem] w-full items-start justify-center overflow-visible pt-2">
			<NavigationMenu items={navMenuItems} ariaLabel="Component demo navigation" />
		</div>
	</DocSandbox>

	<DocPropsTable
		title="Overlay, Banner, Tour & ActionBar Props Reference"
		description="Key props across <Banner />, <Tour /> (<Spotlight />), and <ActionBar />."
		items={[
			{
				name: 'open',
				type: 'boolean',
				default: 'false (Tour/ActionBar) | true (Banner)',
				description: 'Bindable boolean controlling overlay visibility.'
			},
			{
				name: 'steps',
				type: 'TourStep[]',
				required: true,
				description: 'Ordered onboarding steps with optional CSS target selector and placement.'
			},
			{
				name: 'color',
				type: "'primary' | 'neutral' | 'info' | 'success' | 'warning' | 'error'",
				default: "'primary'",
				description: 'Semantic theme color applied to <Banner />.'
			},
			{
				name: 'variant',
				type: "'solid' | 'subtle' | 'outline'",
				default: "'solid'",
				description: 'Visual surface style for <Banner />.'
			},
			{
				name: 'count',
				type: 'number',
				default: '0',
				description:
					'Selection count badge rendered inside <ActionBar />; automatically opens when > 0.'
			},
			{
				name: 'onclear',
				type: '() => void',
				description: 'Callback invoked by the Clear/Esc button inside <ActionBar />.'
			}
		]}
	/>
</div>
