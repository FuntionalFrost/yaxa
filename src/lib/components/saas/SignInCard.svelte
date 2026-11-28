<script module lang="ts">
	import type { AuthCardProps } from './AuthCard.svelte';

	export interface SignInCardSlots {
		root?: string;
		header?: string;
		title?: string;
		description?: string;
		error?: string;
		success?: string;
		passkey?: string;
		social?: string;
		form?: string;
		submit?: string;
		footer?: string;
	}

	export type SignInCardProps = Omit<AuthCardProps, 'mode' | 'ui'> & {
		ui?: SignInCardSlots;
	};
</script>

<script lang="ts">
	import AuthCard from './AuthCard.svelte';
	import { cn } from '#lib/utils/cn.js';
	import { useComponentUi, mergeUi } from '#lib/theme/ui-config.js';

	let { ui: localUi, class: className = '', ...restProps }: SignInCardProps = $props();

	const getGlobalUi = useComponentUi('signInCard');
	let ui = $derived(mergeUi(getGlobalUi() as SignInCardSlots | undefined, localUi));
</script>

<AuthCard mode="signin" class={cn(className)} {ui} {...restProps} />
