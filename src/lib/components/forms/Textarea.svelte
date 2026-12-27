<script module lang="ts">
	import { tv, cn, type VariantProps } from '#lib/utils/cn.js';
	import type { HTMLTextareaAttributes } from 'svelte/elements';

	export const textareaVariants = tv({
		base: 'w-full rounded-lg border bg-white dark:bg-neutral-900 text-neutral-900 dark:text-neutral-100 placeholder:text-neutral-400 dark:placeholder:text-neutral-500 focus:outline-none focus:ring-2 transition-all duration-150 disabled:cursor-not-allowed disabled:opacity-50',
		variants: {
			size: {
				sm: 'text-sm p-2.5',
				md: 'text-base p-3',
				lg: 'text-base p-4'
			},
			status: {
				default:
					'border-neutral-300 dark:border-neutral-700 focus:border-primary-500 focus:ring-primary-500/20',
				error:
					'border-rose-500 text-rose-900 dark:text-rose-100 focus:border-rose-500 focus:ring-rose-500/20',
				success: 'border-emerald-500 focus:border-emerald-500 focus:ring-emerald-500/20'
			},
			resize: {
				none: 'resize-none',
				vertical: 'resize-y',
				horizontal: 'resize-x',
				both: 'resize'
			}
		},
		defaultVariants: {
			size: 'md',
			status: 'default',
			resize: 'vertical'
		}
	});

	export interface TextareaSlots {
		root?: string;
		base?: string;
		count?: string;
	}

	export type TextareaProps = Omit<HTMLTextareaAttributes, 'size'> &
		VariantProps<typeof textareaVariants> & {
			value?: string;
			rows?: number;
			maxlength?: number;
			maxHeight?: number;
			showCount?: boolean;
			autosize?: boolean;
			ui?: TextareaSlots;
			class?: string;
		};
</script>

<script lang="ts">
	import { fromAction } from 'svelte/attachments';
	import { autosize as autosizeAction } from '#lib/actions/autosize.js';
	import { getFormFieldContext } from './form-context';
	import { useComponentUi, mergeUi } from '#lib/theme/ui-config.js';

	let {
		id,
		name,
		value = $bindable(''),
		rows = 4,
		maxlength,
		maxHeight,
		showCount = false,
		autosize = false,
		size = 'md',
		status = 'default',
		resize = 'vertical',
		ui: localUi,
		class: className = '',
		...restProps
	}: TextareaProps = $props();

	const getGlobalUi = useComponentUi('textarea');
	let ui = $derived(mergeUi(getGlobalUi(), localUi));

	const fieldCtx = getFormFieldContext();

	let effectiveId = $derived(id ?? fieldCtx?.id);
	let effectiveName = $derived(name ?? fieldCtx?.name);
	let effectiveStatus = $derived(status !== 'default' ? status : (fieldCtx?.status ?? 'default'));
	let ariaInvalid = $derived(effectiveStatus === 'error' || Boolean(fieldCtx?.error));
	let ariaDescribedBy = $derived(
		[fieldCtx?.descriptionId, fieldCtx?.errorId].filter(Boolean).join(' ') || undefined
	);

	let charCount = $derived(value ? value.length : 0);
</script>

<div data-slot="root" class={cn('relative w-full', ui?.root)}>
	{#if autosize}
		<textarea
			id={effectiveId}
			name={effectiveName}
			bind:value
			rows={1}
			{maxlength}
			data-slot="base"
			aria-invalid={ariaInvalid || undefined}
			aria-describedby={ariaDescribedBy}
			{@attach fromAction(autosizeAction, () => ({ maxHeight }))}
			class={cn(
				textareaVariants({
					size,
					status: effectiveStatus,
					resize: 'none',
					class: className
				}),
				ui?.base
			)}
			{...restProps}></textarea>
	{:else}
		<textarea
			id={effectiveId}
			name={effectiveName}
			bind:value
			{rows}
			{maxlength}
			data-slot="base"
			aria-invalid={ariaInvalid || undefined}
			aria-describedby={ariaDescribedBy}
			class={cn(
				textareaVariants({
					size,
					status: effectiveStatus,
					resize,
					class: className
				}),
				ui?.base
			)}
			{...restProps}></textarea>
	{/if}

	{#if showCount && maxlength}
		<div
			data-slot="count"
			class={cn('mt-1 flex justify-end text-sm text-neutral-500 dark:text-neutral-400', ui?.count)}
		>
			{charCount} / {maxlength}
		</div>
	{/if}
</div>
