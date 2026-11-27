<script module lang="ts">
	import { cn } from '#lib/utils/cn.js';

	export interface SpinnerSlots {
		root?: string;
	}

	export interface SpinnerProps {
		size?: 'xs' | 'sm' | 'md' | 'lg' | 'xl';
		class?: string;
		ui?: SpinnerSlots;
		[key: string]: unknown;
	}
</script>

<script lang="ts">
	import { useComponentUi, mergeUi } from '#lib/theme/ui-config.js';

	let { size = 'md', class: className = '', ui: localUi, ...restProps }: SpinnerProps = $props();

	const getGlobalUi = useComponentUi('spinner');
	let ui = $derived(mergeUi(getGlobalUi(), localUi));

	let sizeClasses = $derived.by(() => {
		switch (size) {
			case 'xs':
				return 'w-3.5 h-3.5';
			case 'sm':
				return 'w-4 h-4';
			case 'lg':
				return 'w-6 h-6';
			case 'xl':
				return 'w-8 h-8';
			case 'md':
			default:
				return 'w-5 h-5';
		}
	});
</script>

<svg
	data-slot="root"
	class={cn('animate-spin text-current', sizeClasses, className, ui?.root)}
	xmlns="http://www.w3.org/2000/svg"
	fill="none"
	viewBox="0 0 24 24"
	aria-hidden="true"
	{...restProps}
>
	<circle class="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" stroke-width="4"></circle>
	<path
		class="opacity-75"
		fill="currentColor"
		d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"
	></path>
</svg>
