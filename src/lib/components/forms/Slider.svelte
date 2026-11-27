<script module lang="ts">
	export interface SliderSlots {
		root?: string;
		input?: string;
	}

	export interface SliderProps {
		id?: string;
		value?: number;
		min?: number;
		max?: number;
		step?: number;
		disabled?: boolean;
		required?: boolean;
		status?: 'default' | 'error' | 'success';
		name?: string;
		label?: string;
		'aria-label'?: string;
		ariaLabel?: string;
		ui?: SliderSlots;
		class?: string;
	}
</script>

<script lang="ts">
	import { cn } from '#lib/utils/cn.js';
	import { useComponentUi, mergeUi } from '#lib/theme/ui-config.js';
	import { getFormFieldContext } from './form-context';

	let {
		id,
		value = $bindable(50),
		min = 0,
		max = 100,
		step = 1,
		disabled = false,
		required = false,
		status = 'default',
		name,
		label,
		'aria-label': ariaLabelAttr,
		ariaLabel,
		ui: localUi,
		class: className = ''
	}: SliderProps = $props();

	const getGlobalUi = useComponentUi('slider');
	let ui = $derived(mergeUi(getGlobalUi(), localUi));

	const fieldCtx = getFormFieldContext();

	let effectiveName = $derived(name ?? fieldCtx?.name ?? 'slider');
	let effectiveId = $derived(id ?? fieldCtx?.id ?? effectiveName);
	let effectiveRequired = $derived(required || Boolean(fieldCtx?.required));
	let effectiveStatus = $derived(status !== 'default' ? status : (fieldCtx?.status ?? 'default'));
	let ariaInvalid = $derived(effectiveStatus === 'error' || Boolean(fieldCtx?.error));
	let ariaDescribedBy = $derived(
		[fieldCtx?.descriptionId, fieldCtx?.errorId].filter(Boolean).join(' ') || undefined
	);

	let percentage = $derived(((value - min) / (max - min)) * 100);
</script>

<div
	data-slot="root"
	class={cn('relative flex w-full touch-none items-center select-none', ui?.root, className)}
>
	<input
		data-slot="input"
		id={effectiveId}
		type="range"
		bind:value
		{min}
		{max}
		{step}
		{disabled}
		required={effectiveRequired}
		name={effectiveName}
		aria-label={ariaLabelAttr || ariaLabel || label || fieldCtx?.name || 'Slider'}
		aria-invalid={ariaInvalid || undefined}
		aria-describedby={ariaDescribedBy}
		aria-valuenow={value}
		aria-valuemin={min}
		aria-valuemax={max}
		class={cn(
			'h-2 w-full cursor-pointer appearance-none rounded-lg bg-neutral-200 accent-primary-600 disabled:cursor-not-allowed disabled:opacity-50 dark:bg-neutral-800',
			ariaInvalid ? 'ring-2 ring-rose-500/30' : '',
			ui?.input
		)}
		style="background: linear-gradient(to right, rgb(37 99 235) {percentage}%, rgb(228 228 231) {percentage}%);"
	/>
</div>
