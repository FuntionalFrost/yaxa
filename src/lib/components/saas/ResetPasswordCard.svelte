<script module lang="ts">
	import type { AuthCardProps } from './AuthCard.svelte';

	export interface ResetPasswordCardSlots {
		root?: string;
		header?: string;
		title?: string;
		description?: string;
		error?: string;
		success?: string;
		form?: string;
		submit?: string;
		footer?: string;
	}

	export type ResetPasswordCardProps = Omit<AuthCardProps, 'mode' | 'ui'> & {
		ui?: ResetPasswordCardSlots;
	};
</script>

<script lang="ts">
	import AuthCard from './AuthCard.svelte';
	import { cn } from '#lib/utils/cn.js';
	import { useComponentUi, mergeUi } from '#lib/theme/ui-config.js';

	let { ui: localUi, class: className = '', ...restProps }: ResetPasswordCardProps = $props();

	const getGlobalUi = useComponentUi('resetPasswordCard');
	let ui = $derived(mergeUi(getGlobalUi() as ResetPasswordCardSlots | undefined, localUi));
</script>

<AuthCard mode="reset-password" class={cn(className)} {ui} {...restProps} />
