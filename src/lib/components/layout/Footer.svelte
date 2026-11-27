<script module lang="ts">
	import type { Snippet } from 'svelte';
	import type { SiteConfig } from '#lib/site/config.js';

	export interface FooterSlots {
		root?: string;
		container?: string;
		grid?: string;
		brand?: string;
		column?: string;
		heading?: string;
	}

	export interface FooterProps {
		config?: SiteConfig;
		newsletter?: Snippet;
		ui?: FooterSlots;
		class?: string;
	}
</script>

<script lang="ts">
	import { computeProjectBadge } from '#lib/site/config.js';
	import Container from './Container.svelte';
	import Icon from '../elements/Icon.svelte';
	import Logo from '../elements/Logo.svelte';
	import { useYaxa } from '#lib/site/context.js';
	import { cn } from '#lib/utils/cn.js';
	import { useComponentUi, mergeUi } from '#lib/theme/ui-config.js';

	let { config, newsletter, ui: localUi, class: className = '' }: FooterProps = $props();

	const getGlobalUi = useComponentUi('footer');
	let ui = $derived(mergeUi(getGlobalUi(), localUi));

	const yaxa = useYaxa();
	let currentConfig = $derived(config || yaxa.config);
	let currentYear = new Date().getFullYear();

	let company = $derived(currentConfig.company);
	let legal = $derived(currentConfig.legal);
	let legalLinks = $derived(legal?.links);
	let entityName = $derived(company?.legalName || currentConfig.author?.name || currentConfig.name);
	let projectBadge = $derived(
		currentConfig.project ? computeProjectBadge(currentConfig.project) : null
	);

	let hasLegalLinks = $derived(
		Boolean(
			legalLinks?.privacy || legalLinks?.terms || legalLinks?.refunds || legalLinks?.impressum
		)
	);

	let copiedEmail = $state(false);

	function copyEmail(email: string) {
		if (typeof navigator !== 'undefined' && navigator.clipboard) {
			navigator.clipboard.writeText(email);
			copiedEmail = true;
			setTimeout(() => {
				copiedEmail = false;
			}, 2000);
		}
	}
</script>

<footer
	data-slot="root"
	class={cn(
		'border-t border-neutral-200 bg-white dark:border-neutral-800 dark:bg-neutral-950',
		ui?.root,
		className
	)}
>
	<Container size="lg">
		<div data-slot="container" class={cn('py-12 md:py-16', ui?.container)}>
			<div
				data-slot="grid"
				class={cn('grid grid-cols-1 gap-8 md:grid-cols-4 lg:grid-cols-5', ui?.grid)}
			>
				<!-- Brand Info -->
				<div data-slot="brand" class={cn('space-y-4 md:col-span-2 lg:col-span-2', ui?.brand)}>
					<div class="flex flex-wrap items-center gap-3">
						<a href="/" class="inline-flex items-center gap-2.5 font-bold tracking-tight">
							<Logo size="sm" showText text={currentConfig.name} />
						</a>
						{#if projectBadge}
							<span
								class="inline-flex items-center rounded-full border border-primary-200/50 bg-primary-50 px-2.5 py-0.5 text-xs font-semibold text-primary-700 dark:border-primary-800/50 dark:bg-primary-950/60 dark:text-primary-400"
							>
								{projectBadge}
							</span>
						{/if}
					</div>
					<p class="max-w-sm text-base text-neutral-600 dark:text-neutral-400">
						{currentConfig.description}
					</p>
					{#if currentConfig.email}
						<div
							class="flex flex-wrap items-center gap-2 text-xs text-neutral-500 dark:text-neutral-400"
						>
							<span>Contact:</span>
							<a
								href="mailto:{currentConfig.email}"
								class="font-medium text-neutral-700 transition-colors hover:text-primary-600 hover:underline dark:text-neutral-300 dark:hover:text-primary-400"
							>
								{currentConfig.email}
							</a>
							<button
								type="button"
								onclick={() => copyEmail(currentConfig.email!)}
								class="inline-flex items-center justify-center rounded p-1.5 text-neutral-400 transition-colors hover:bg-neutral-100 hover:text-neutral-700 dark:hover:bg-neutral-800 dark:hover:text-neutral-200"
								aria-label="Copy email address"
								title={copiedEmail ? 'Copied to clipboard!' : 'Copy email address'}
							>
								{#if copiedEmail}
									<Icon name="check" size="xs" class="text-emerald-500" />
								{:else}
									<Icon name="clipboard" size="xs" />
								{/if}
							</button>
						</div>
					{/if}

					<div class="pt-2 text-xs text-neutral-500 dark:text-neutral-400">
						<div class="flex flex-wrap items-center gap-x-2 gap-y-1">
							<span>© {currentYear} {entityName}.</span>
							{#if currentConfig.project?.license}
								<span>· {currentConfig.project.license} Licensed</span>
							{/if}
							{#if company?.address}
								<span>· {company.address}</span>
							{/if}
							{#if company?.vatNumber}
								<span>· VAT: {company.vatNumber}</span>
							{/if}
							{#if company?.registrationCourt}
								<span>· {company.registrationCourt}</span>
							{/if}
						</div>
					</div>
				</div>

				<!-- Quick Links -->
				<div data-slot="column" class={ui?.column}>
					<h3
						data-slot="heading"
						class={cn('text-base font-semibold text-neutral-900 dark:text-white', ui?.heading)}
					>
						Navigation
					</h3>
					<ul class="mt-4 space-y-2.5 text-sm text-neutral-600 dark:text-neutral-400">
						{#each currentConfig.nav || [] as item, i (`${i}-${item.href}`)}
							<li>
								<a
									href={item.href}
									class="transition-colors hover:text-primary-600 dark:hover:text-primary-400"
								>
									{item.label}
								</a>
							</li>
						{/each}
					</ul>
				</div>

				<!-- Legal Links -->
				{#if hasLegalLinks}
					<div data-slot="column" class={ui?.column}>
						<h3
							data-slot="heading"
							class={cn('text-base font-semibold text-neutral-900 dark:text-white', ui?.heading)}
						>
							Legal & Compliance
						</h3>
						<ul class="mt-4 space-y-2.5 text-sm text-neutral-600 dark:text-neutral-400">
							{#if legalLinks?.privacy}
								<li>
									<a
										href={legalLinks.privacy}
										class="transition-colors hover:text-primary-600 dark:hover:text-primary-400"
									>
										Privacy Policy
									</a>
								</li>
							{/if}
							{#if legalLinks?.terms}
								<li>
									<a
										href={legalLinks.terms}
										class="transition-colors hover:text-primary-600 dark:hover:text-primary-400"
									>
										Terms of Service
									</a>
								</li>
							{/if}
							{#if legalLinks?.refunds}
								<li>
									<a
										href={legalLinks.refunds}
										class="transition-colors hover:text-primary-600 dark:hover:text-primary-400"
									>
										Cancellation & Refunds
									</a>
								</li>
							{/if}
							{#if legalLinks?.impressum}
								<li>
									<a
										href={legalLinks.impressum}
										class="transition-colors hover:text-primary-600 dark:hover:text-primary-400"
									>
										Impressum
									</a>
								</li>
							{/if}
						</ul>
					</div>
				{/if}

				<!-- Socials & Newsletter -->
				<div data-slot="column" class={ui?.column}>
					<h3
						data-slot="heading"
						class={cn('text-base font-semibold text-neutral-900 dark:text-white', ui?.heading)}
					>
						Community
					</h3>
					<div class="mt-4 flex items-center gap-3">
						{#if currentConfig.socials?.github || currentConfig.project?.repositoryUrl}
							<a
								href={currentConfig.socials?.github || currentConfig.project?.repositoryUrl}
								target="_blank"
								rel="noopener noreferrer"
								class="inline-flex h-8 w-8 items-center justify-center rounded-lg text-neutral-500 hover:bg-neutral-100 hover:text-neutral-900 dark:hover:bg-neutral-800 dark:hover:text-white"
								aria-label="GitHub"
							>
								<Icon name="github" size="sm" />
							</a>
						{/if}
						{#if currentConfig.socials?.npm}
							<a
								href={currentConfig.socials.npm}
								target="_blank"
								rel="noopener noreferrer"
								class="inline-flex h-8 w-8 items-center justify-center rounded-lg text-neutral-500 hover:bg-neutral-100 hover:text-red-500 dark:hover:bg-neutral-800 dark:hover:text-red-400"
								aria-label="npm"
							>
								<Icon name="npm" size="sm" />
							</a>
						{/if}
						{#if currentConfig.socials?.twitter}
							<a
								href={currentConfig.socials.twitter}
								target="_blank"
								rel="noopener noreferrer"
								class="inline-flex h-8 w-8 items-center justify-center rounded-lg text-neutral-500 hover:bg-neutral-100 hover:text-neutral-900 dark:hover:bg-neutral-800 dark:hover:text-white"
								aria-label="Twitter"
							>
								<Icon name="twitter" size="sm" />
							</a>
						{/if}
					</div>

					{#if newsletter}
						<div class="mt-4">
							{@render newsletter()}
						</div>
					{/if}
				</div>
			</div>
		</div>
	</Container>
</footer>
