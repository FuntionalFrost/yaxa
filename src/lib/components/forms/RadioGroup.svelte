<script module lang="ts">
	export interface RadioOption {
		value: string;
		label: string;
		description?: string;
		disabled?: boolean;
	}

	export interface RadioGroupSlots {
		root?: string;
		item?: string;
		indicator?: string;
		label?: string;
		description?: string;
	}

	export interface RadioGroupProps {
		id?: string;
		value?: string;
		options?: RadioOption[];
		name?: string;
		orientation?: 'horizontal' | 'vertical';
		card?: boolean;
		required?: boolean;
		status?: 'default' | 'error' | 'success';
		ui?: RadioGroupSlots;
		class?: string;
	}
</script>

<script lang="ts">
	import { cn } from '#lib/utils/cn.js';
	import { useComponentUi, mergeUi } from '#lib/theme/ui-config.js';
	import { getFormFieldContext } from './form-context';

	let {
		id,
		value = $bindable(''),
		options = [],
		name,
		orientation = 'vertical',
		card = false,
		required = false,
		status = 'default',
		ui: localUi,
		class: className = ''
	}: RadioGroupProps = $props();

	const getGlobalUi = useComponentUi('radioGroup');
	let ui = $derived(mergeUi(getGlobalUi(), localUi));

	const fieldCtx = getFormFieldContext();

	let effectiveId = $derived(id ?? fieldCtx?.id);
	let effectiveName = $derived(name ?? fieldCtx?.name ?? 'radio-group');
	let effectiveRequired = $derived(required || Boolean(fieldCtx?.required));
	let effectiveStatus = $derived(status !== 'default' ? status : (fieldCtx?.status ?? 'default'));
	let ariaInvalid = $derived(effectiveStatus === 'error' || Boolean(fieldCtx?.error));
	let ariaDescribedBy = $derived(
		[fieldCtx?.descriptionId, fieldCtx?.errorId].filter(Boolean).join(' ') || undefined
	);
</script>

<div
	id={effectiveId}
	data-slot="root"
	class={cn(
		'flex',
		orientation === 'horizontal' ? 'flex-row flex-wrap gap-4' : 'flex-col gap-2',
		ui?.root,
		className
	)}
	role="radiogroup"
	aria-invalid={ariaInvalid || undefined}
	aria-describedby={ariaDescribedBy}
	aria-required={effectiveRequired || undefined}
>
	{#each options as opt, i (`${i}-${opt.value}`)}
		{const isSelected = $derived(value === opt.value)}
		<label
			data-slot="item"
			class={cn(
				'relative flex items-start gap-3 select-none',
				opt.disabled ? 'cursor-not-allowed opacity-50' : 'cursor-pointer',
				card
					? cn(
							'rounded-xl border p-4 transition-all',
							ariaInvalid
								? 'border-rose-500 dark:border-rose-500'
								: isSelected
									? 'border-primary-500 bg-primary-50/30 dark:border-primary-500 dark:bg-primary-950/20'
									: 'border-neutral-200 bg-white hover:border-neutral-300 dark:border-neutral-800 dark:bg-neutral-900 dark:hover:border-neutral-700'
						)
					: '',
				ui?.item
			)}
		>
			<input
				id={`${effectiveId || effectiveName}-${opt.value}`}
				type="radio"
				name={effectiveName}
				value={opt.value}
				disabled={opt.disabled}
				required={effectiveRequired}
				checked={isSelected}
				aria-label={opt.label}
				onchange={() => (value = opt.value)}
				class="sr-only"
			/>
			<div
				data-slot="indicator"
				class={cn(
					'mt-0.5 flex h-4 w-4 shrink-0 items-center justify-center rounded-full border transition-all',
					isSelected
						? 'border-primary-600 bg-primary-600 text-white'
						: ariaInvalid
							? 'border-rose-500 bg-white dark:border-rose-500 dark:bg-neutral-900'
							: 'border-neutral-300 bg-white dark:border-neutral-700 dark:bg-neutral-900',
					ui?.indicator
				)}
			>
				{#if isSelected}
					<div class="h-1.5 w-1.5 rounded-full bg-white"></div>
				{/if}
			</div>

			<div class="text-sm leading-5">
				<span
					data-slot="label"
					class={cn('font-medium text-neutral-800 dark:text-neutral-200', ui?.label)}
				>
					{opt.label}
				</span>
				{#if opt.description}
					<p
						data-slot="description"
						class={cn('text-sm text-neutral-500 dark:text-neutral-400', ui?.description)}
					>
						{opt.description}
					</p>
				{/if}
			</div>
		</label>
	{/each}
</div>
