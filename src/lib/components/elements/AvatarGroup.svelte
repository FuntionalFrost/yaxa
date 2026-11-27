<script module lang="ts">
	import { cn } from '../../utils/cn';
	import type { Snippet } from 'svelte';

	export interface AvatarGroupSlots {
		root?: string;
	}

	export interface AvatarGroupProps {
		ui?: AvatarGroupSlots;
		class?: string;
		children?: Snippet;
	}
</script>

<script lang="ts">
	import { useComponentUi, mergeUi } from '#lib/theme/ui-config.js';

	let { ui: localUi, class: className = '', children }: AvatarGroupProps = $props();

	const getGlobalUi = useComponentUi('avatarGroup');
	let ui = $derived(mergeUi(getGlobalUi(), localUi));
</script>

<div
	data-slot="root"
	class={cn(
		'inline-flex items-center -space-x-2 *:ring-2 *:ring-white dark:*:ring-neutral-900',
		className,
		ui?.root
	)}
>
	{#if children}
		{@render children()}
	{/if}
</div>
