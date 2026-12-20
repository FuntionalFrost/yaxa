<script module lang="ts">
	import { tv, cn, type VariantProps } from '#lib/utils/cn.js';

	export const inputTagsVariants = tv({
		slots: {
			root: 'w-full',
			container:
				'flex min-h-9 w-full flex-wrap items-center gap-1.5 rounded-lg border bg-white px-2.5 py-1.5 text-sm shadow-xs transition-colors focus-within:ring-2 focus-within:ring-[var(--yaxa-ring)] dark:bg-neutral-900',
			tag: 'inline-flex max-w-full items-center gap-1 rounded-md border border-neutral-200 bg-neutral-100 px-2 py-0.5 text-xs font-medium text-neutral-800 dark:border-neutral-700 dark:bg-neutral-800 dark:text-neutral-200',
			tagLabel: 'truncate',
			tagRemove:
				'inline-flex h-3.5 w-3.5 shrink-0 items-center justify-center rounded-sm text-neutral-500 transition-colors hover:bg-neutral-200 hover:text-neutral-900 focus-visible:ring-1 focus-visible:ring-[var(--yaxa-ring)] focus-visible:outline-none dark:text-neutral-400 dark:hover:bg-neutral-700 dark:hover:text-white',
			input:
				'min-w-[8rem] flex-1 bg-transparent text-sm text-neutral-900 placeholder:text-neutral-400 focus:outline-none disabled:cursor-not-allowed dark:text-neutral-100 dark:placeholder:text-neutral-500'
		},
		variants: {
			size: {
				sm: {
					container: 'min-h-8 px-2 py-1 text-xs',
					tag: 'px-1.5 py-0 text-[11px]',
					input: 'text-xs'
				},
				md: {
					container: 'min-h-9 px-2.5 py-1.5 text-sm',
					input: 'text-sm'
				},
				lg: {
					container: 'min-h-11 px-3 py-2 text-base',
					tag: 'px-2.5 py-0.5 text-xs',
					input: 'text-base'
				}
			},
			status: {
				default: {
					container:
						'border-neutral-300 focus-within:border-primary-500 dark:border-neutral-700 dark:focus-within:border-primary-400'
				},
				error: {
					container:
						'border-rose-500 focus-within:border-rose-500 focus-within:ring-rose-500/25 dark:border-rose-500'
				},
				success: {
					container:
						'border-emerald-500 focus-within:border-emerald-500 focus-within:ring-emerald-500/25 dark:border-emerald-500'
				}
			}
		},
		defaultVariants: {
			size: 'md',
			status: 'default'
		}
	});

	export type InputTagsVariants = VariantProps<typeof inputTagsVariants>;
	export type InputTagsSlots = keyof typeof inputTagsVariants.slots;

	export interface InputTagsProps {
		/** Bindable list of tag strings. */
		value?: string[];
		/** Placeholder text when typing a new tag. */
		placeholder?: string;
		/** Optional form field name (renders hidden inputs for FormData submission). */
		name?: string;
		/** Optional element id. */
		id?: string;
		/** Marks input as required when no tags are present. */
		required?: boolean;
		/** Disables adding or removing tags. */
		disabled?: boolean;
		/** Makes tags read-only. */
		readonly?: boolean;
		/** Maximum number of tags allowed. */
		maxTags?: number;
		/** Allow duplicate tag strings (default `false`). */
		allowDuplicates?: boolean;
		/** Key delimiters that commit the current tag (default `['Enter', ',']`). */
		delimiters?: string[];
		/** Optional custom tag validator. */
		validate?: (tag: string) => boolean;
		/** Size variant. */
		size?: InputTagsVariants['size'];
		/** Validation status variant. */
		status?: InputTagsVariants['status'];
		/** Accessible label for the text input. */
		ariaLabel?: string;
		/** Granular slot class overrides. */
		ui?: Partial<Record<InputTagsSlots, string>>;
		/** Additional root classes. */
		class?: string;
		/** Callback fired whenever tags change. */
		onchange?: (tags: string[]) => void;
	}
</script>

<script lang="ts">
	import Icon from '../elements/Icon.svelte';
	import { getFormFieldContext } from './form-context.js';
	import { useComponentUi, mergeUi } from '#lib/theme/ui-config.js';

	let {
		value = $bindable<string[]>([]),
		placeholder = 'Add tag...',
		name,
		id,
		required = false,
		disabled = false,
		readonly = false,
		maxTags,
		allowDuplicates = false,
		delimiters = ['Enter', ','],
		validate,
		size = 'md',
		status,
		ariaLabel = 'Add tags',
		ui: localUi,
		class: className = '',
		onchange
	}: InputTagsProps = $props();

	const fieldCtx = getFormFieldContext();
	const getGlobalUi = useComponentUi('inputTags');
	let ui = $derived(mergeUi(getGlobalUi(), localUi));

	let resolvedId = $derived(id ?? fieldCtx?.id);
	let resolvedName = $derived(name ?? fieldCtx?.name);
	let resolvedRequired = $derived(required || Boolean(fieldCtx?.required));
	let resolvedStatus = $derived(status ?? fieldCtx?.status ?? 'default');
	let describedBy = $derived(
		[fieldCtx?.errorId, fieldCtx?.descriptionId].filter(Boolean).join(' ') || undefined
	);

	let styles = $derived(inputTagsVariants({ size, status: resolvedStatus }));
	let draft = $state('');
	let inputEl: HTMLInputElement | undefined = $state();

	function addTag(raw: string) {
		if (disabled || readonly) return;
		const trimmed = raw.trim();
		if (!trimmed) return;
		if (maxTags !== undefined && value.length >= maxTags) return;
		if (!allowDuplicates && value.includes(trimmed)) return;
		if (validate && !validate(trimmed)) return;

		value = [...value, trimmed];
		onchange?.(value);
	}

	function removeTagAt(index: number) {
		if (disabled || readonly) return;
		if (index < 0 || index >= value.length) return;
		value = value.filter((_, i) => i !== index);
		onchange?.(value);
	}

	function handleKeydown(event: KeyboardEvent) {
		if (disabled || readonly) return;

		if (delimiters.includes(event.key)) {
			if (draft.trim()) {
				event.preventDefault();
				addTag(draft);
				draft = '';
			} else if (event.key === ',') {
				event.preventDefault();
			}
			return;
		}

		if (event.key === 'Backspace' && draft === '' && value.length > 0) {
			event.preventDefault();
			removeTagAt(value.length - 1);
		}
	}

	function handlePaste(event: ClipboardEvent) {
		if (disabled || readonly) return;
		const text = event.clipboardData?.getData('text');
		if (!text) return;

		const parts = text
			.split(/[,\n\r]+/)
			.map((p) => p.trim())
			.filter(Boolean);
		if (parts.length > 1) {
			event.preventDefault();
			for (const part of parts) {
				addTag(part);
			}
			draft = '';
		}
	}

	function handleBlur() {
		if (draft.trim()) {
			addTag(draft);
			draft = '';
		}
	}
</script>

<div data-slot="root" class={cn(styles.root(), className, ui?.root)}>
	{#if resolvedName}
		{#each value as tag, i (`${tag}-${i}`)}
			<input type="hidden" name={resolvedName} value={tag} />
		{/each}
	{/if}

	<div
		data-slot="container"
		role="presentation"
		onclick={() => inputEl?.focus()}
		class={cn(
			styles.container(),
			disabled ? 'cursor-not-allowed opacity-60' : 'cursor-text',
			ui?.container
		)}
	>
		{#each value as tag, i (`${tag}-${i}`)}
			<span data-slot="tag" class={cn(styles.tag(), ui?.tag)}>
				<span data-slot="tagLabel" class={cn(styles.tagLabel(), ui?.tagLabel)}>{tag}</span>
				{#if !disabled && !readonly}
					<button
						type="button"
						data-slot="tagRemove"
						aria-label={`Remove ${tag}`}
						onclick={(e) => {
							e.stopPropagation();
							removeTagAt(i);
						}}
						class={cn(styles.tagRemove(), ui?.tagRemove)}
					>
						<Icon name="x" size="xs" />
					</button>
				{/if}
			</span>
		{/each}

		<input
			bind:this={inputEl}
			bind:value={draft}
			id={resolvedId}
			type="text"
			{disabled}
			{readonly}
			required={resolvedRequired && value.length === 0}
			placeholder={maxTags !== undefined && value.length >= maxTags ? '' : placeholder}
			aria-label={ariaLabel}
			aria-invalid={resolvedStatus === 'error' ? 'true' : undefined}
			aria-describedby={describedBy}
			onkeydown={handleKeydown}
			onpaste={handlePaste}
			onblur={handleBlur}
			data-slot="input"
			class={cn(styles.input(), ui?.input)}
		/>
	</div>
</div>
