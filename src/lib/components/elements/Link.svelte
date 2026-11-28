<script module lang="ts">
	import type { Snippet } from 'svelte';
	import type { HTMLAnchorAttributes } from 'svelte/elements';

	export interface LinkSlots {
		root?: string;
		icon?: string;
	}

	export interface LinkProps extends HTMLAnchorAttributes {
		href: string;
		activeClass?: string;
		inactiveClass?: string;
		exact?: boolean;
		external?: boolean;
		showExternalIcon?: boolean;
		ui?: LinkSlots;
		class?: string;
		children?: Snippet;
	}
</script>

<script lang="ts">
	import { page } from '$app/state';
	import Icon from './Icon.svelte';
	import { cn } from '#lib/utils/cn.js';
	import { useComponentUi, mergeUi } from '#lib/theme/ui-config.js';

	let {
		href,
		activeClass = 'text-primary-600 dark:text-primary-400 font-semibold',
		inactiveClass = 'text-neutral-600 dark:text-neutral-400 hover:text-neutral-900 dark:hover:text-neutral-100',
		exact = false,
		external,
		showExternalIcon = false,
		ui: localUi,
		class: className = '',
		children,
		...restProps
	}: LinkProps = $props();

	const getGlobalUi = useComponentUi('link');
	let ui = $derived(mergeUi(getGlobalUi(), localUi));

	let isExternal = $derived(
		external ?? (href.startsWith('http://') || href.startsWith('https://') || href.startsWith('//'))
	);

	let isActive = $derived.by(() => {
		if (isExternal) return false;
		try {
			const currentPath = page.url.pathname;
			if (exact) return currentPath === href;
			return currentPath === href || (href !== '/' && currentPath.startsWith(href));
		} catch {
			return false;
		}
	});
</script>

<a
	{href}
	data-slot="root"
	class={cn(
		'inline-flex items-center gap-1 transition-colors duration-150',
		isActive ? activeClass : inactiveClass,
		className,
		ui?.root
	)}
	aria-current={isActive ? 'page' : undefined}
	target={isExternal ? '_blank' : undefined}
	rel={isExternal ? 'noopener noreferrer' : undefined}
	{...restProps}
>
	{#if children}
		{@render children()}
	{/if}

	{#if isExternal && showExternalIcon}
		<Icon data-slot="icon" name="external-link" size="xs" class={ui?.icon} />
	{/if}
</a>
