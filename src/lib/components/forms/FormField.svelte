<script module lang="ts">
	import type { Snippet } from 'svelte';
	import { cn } from '../../utils/cn';

	export interface FormFieldSlots {
		root?: string;
		header?: string;
		label?: string;
		hint?: string;
		tainted?: string;
		description?: string;
		error?: string;
	}

	export interface FormFieldProps {
		id?: string;
		name?: string;
		label?: string;
		description?: string;
		error?: string;
		hint?: string;
		required?: boolean;
		showTainted?: boolean;
		ui?: FormFieldSlots;
		class?: string;
		children?: Snippet;
	}
</script>

<script lang="ts">
	import { getFormContext, setFormFieldContext } from './form-context';
	import { useComponentUi, mergeUi } from '#lib/theme/ui-config.js';

	let {
		id,
		name,
		label,
		description,
		error,
		hint,
		required = false,
		showTainted = false,
		ui: localUi,
		class: className = '',
		children
	}: FormFieldProps = $props();

	const getGlobalUi = useComponentUi('formField');
	let ui = $derived(mergeUi(getGlobalUi(), localUi));

	const formContext = getFormContext();

	// Auto-generate stable ids
	const generatedId = $derived(id || (name ? `yaxa-field-${name}` : undefined));
	const descriptionId = $derived(description && generatedId ? `${generatedId}-desc` : undefined);
	const errorId = $derived(generatedId ? `${generatedId}-err` : undefined);

	// Context lookups
	let contextError = $derived(
		name && formContext?.getFieldError ? formContext.getFieldError(name) : undefined
	);
	let effectiveError = $derived(error ?? contextError);

	let contextConstraint = $derived(
		name && formContext?.getFieldConstraint ? formContext.getFieldConstraint(name) : undefined
	);
	let effectiveRequired = $derived(required || Boolean(contextConstraint?.required));

	let isTainted = $derived(
		name && formContext?.isFieldTainted ? formContext.isFieldTainted(name) : false
	);

	let fieldStatus = $derived<'default' | 'error' | 'success'>(effectiveError ? 'error' : 'default');

	setFormFieldContext({
		get id() {
			return generatedId;
		},
		get name() {
			return name;
		},
		get required() {
			return effectiveRequired;
		},
		get error() {
			return effectiveError;
		},
		get status() {
			return fieldStatus;
		},
		get descriptionId() {
			return descriptionId;
		},
		get errorId() {
			return errorId;
		}
	});
</script>

<div data-slot="root" class={cn('space-y-1.5', className, ui?.root)}>
	{#if label || hint || (showTainted && isTainted)}
		<div data-slot="header" class={cn('flex items-center justify-between', ui?.header)}>
			{#if label}
				<label
					data-slot="label"
					for={generatedId}
					class={cn('block text-sm font-medium text-neutral-700 dark:text-neutral-300', ui?.label)}
				>
					{label}
					{#if effectiveRequired}
						<span class="ml-0.5 text-rose-500">*</span>
					{/if}
				</label>
			{/if}

			<div class="flex items-center gap-2">
				{#if showTainted && isTainted}
					<span
						data-slot="tainted"
						class={cn(
							'inline-flex items-center rounded bg-amber-50 px-1.5 py-0.5 text-[10px] font-medium text-amber-700 dark:bg-amber-950/40 dark:text-amber-400',
							ui?.tainted
						)}
					>
						modified
					</span>
				{/if}
				{#if hint}
					<span
						data-slot="hint"
						class={cn('text-xs text-neutral-500 dark:text-neutral-400', ui?.hint)}
					>
						{hint}
					</span>
				{/if}
			</div>
		</div>
	{/if}

	{#if description}
		<p
			data-slot="description"
			id={descriptionId}
			class={cn('text-xs text-neutral-500 dark:text-neutral-400', ui?.description)}
		>
			{description}
		</p>
	{/if}

	{#if children}
		{@render children()}
	{/if}

	{#if effectiveError}
		<p
			data-slot="error"
			id={errorId}
			class={cn('text-xs font-medium text-rose-600 dark:text-rose-400', ui?.error)}
		>
			{effectiveError}
		</p>
	{/if}
</div>
