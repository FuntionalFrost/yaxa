<script module lang="ts">
	import type { AuthCardProps } from './AuthCard.svelte';

	export interface SignUpCardSlots {
		root?: string;
		header?: string;
		title?: string;
		description?: string;
		error?: string;
		success?: string;
		social?: string;
		form?: string;
		submit?: string;
		footer?: string;
	}

	export type SignUpCardProps = Omit<AuthCardProps, 'mode' | 'ui'> & {
		ui?: SignUpCardSlots;
	};
</script>

<script lang="ts">
	import AuthCard from './AuthCard.svelte';
	import { cn } from '#lib/utils/cn.js';
	import { useComponentUi, mergeUi } from '#lib/theme/ui-config.js';

	let { ui: localUi, class: className = '', ...restProps }: SignUpCardProps = $props();

	const getGlobalUi = useComponentUi('signUpCard');
	let ui = $derived(mergeUi(getGlobalUi() as SignUpCardSlots | undefined, localUi));
</script>

<AuthCard mode="signup" class={cn(className)} {ui} {...restProps} />
