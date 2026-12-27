<script module lang="ts">
	import type { IconSource } from '../elements/Icon.svelte';

	export interface ToggleItem {
		value: string;
		label: string;
		icon?: IconSource;
		badge?: string;
		disabled?: boolean;
	}

	export interface ToggleGroupSlots {
		root?: string;
		item?: string;
	}

	export interface ToggleGroupProps {
		id?: string;
		name?: string;
		required?: boolean;
		status?: 'default' | 'error' | 'success';
		items: (ToggleItem | string)[];
		value?: string | string[];
		multiple?: boolean;
		size?: 'sm' | 'md' | 'lg';
		variant?: 'solid' | 'outline' | 'subtle';
		block?: boolean;
		disabled?: boolean;
		ui?: ToggleGroupSlots;
		class?: string;
		onchange?: (value: string | string[]) => void;
	}
</script>

<script lang="ts">
	import Icon from '../elements/Icon.svelte';
	import Badge from '../elements/Badge.svelte';
	import { cn } from '#lib/utils/cn.js';
	import { useComponentUi, mergeUi } from '#lib/theme/ui-config.js';
	import { getFormFieldContext } from './form-context';

	let {
		id,
		name,
		required = false,
		status = 'default',
		items = [],
		value = $bindable(),
		multiple = false,
		size = 'md',
		variant = 'solid',
		block = false,
		disabled = false,
		ui: localUi,
		class: className = '',
		onchange
	}: ToggleGroupProps = $props();

	const getGlobalUi = useComponentUi('toggleGroup');
	let ui = $derived(mergeUi(getGlobalUi(), localUi));

	const fieldCtx = getFormFieldContext();

	let effectiveId = $derived(id ?? fieldCtx?.id);
	let effectiveName = $derived(name ?? fieldCtx?.name);
	let effectiveRequired = $derived(required || Boolean(fieldCtx?.required));
	let effectiveStatus = $derived(status !== 'default' ? status : (fieldCtx?.status ?? 'default'));
	let ariaInvalid = $derived(effectiveStatus === 'error' || Boolean(fieldCtx?.error));
	let ariaDescribedBy = $derived(
		[fieldCtx?.descriptionId, fieldCtx?.errorId].filter(Boolean).join(' ') || undefined
	);

	let normalizedItems = $derived<ToggleItem[]>(
		items.map((item) => {
			if (typeof item === 'string') {
				return { value: item, label: item };
			}
			return item;
		})
	);

	function isSelected(itemVal: string): boolean {
		if (multiple && Array.isArray(value)) {
			return value.includes(itemVal);
		}
		if (value === undefined && normalizedItems.length > 0 && !multiple) {
			return normalizedItems[0]?.value === itemVal;
		}
		return value === itemVal;
	}

	function handleSelect(itemVal: string) {
		if (disabled) return;
		if (multiple) {
			const current = Array.isArray(value) ? [...value] : [];
			const idx = current.indexOf(itemVal);
			if (idx > -1) {
				current.splice(idx, 1);
			} else {
				current.push(itemVal);
			}
			value = current;
			onchange?.(current);
		} else {
			value = itemVal;
			onchange?.(itemVal);
		}
	}

	let sizeClasses = $derived.by(() => {
		switch (size) {
			case 'sm':
				return {
					container: 'p-0.5 gap-0.5 rounded-lg text-xs',
					item: 'px-2.5 py-1 text-xs gap-1.5'
				};
			case 'lg':
				return {
					container: 'p-1.5 gap-1.5 rounded-xl text-base',
					item: 'px-4 py-2 text-base gap-2'
				};
			case 'md':
			default:
				return { container: 'p-1 gap-1 rounded-lg text-sm', item: 'px-3 py-1.5 text-sm gap-2' };
		}
	});

	let containerVariantClasses = $derived.by(() => {
		switch (variant) {
			case 'outline':
				return 'border border-neutral-200 bg-transparent dark:border-neutral-800';
			case 'subtle':
				return 'bg-neutral-100/70 dark:bg-neutral-900/70 border border-neutral-200/50 dark:border-neutral-800/50';
			case 'solid':
			default:
				return 'bg-neutral-100 dark:bg-neutral-800/80';
		}
	});
</script>

{#if effectiveName}
	<input
		type="hidden"
		name={effectiveName}
		value={Array.isArray(value) ? value.join(',') : (value ?? '')}
		{disabled}
	/>
{/if}

<div
	id={effectiveId}
	data-slot="root"
	role="group"
	data-invalid={ariaInvalid || undefined}
	data-required={effectiveRequired || undefined}
	aria-describedby={ariaDescribedBy}
	class={cn(
		'inline-flex max-w-full flex-wrap items-center select-none',
		block ? 'flex w-full' : '',
		sizeClasses.container,
		containerVariantClasses,
		ariaInvalid ? 'ring-1 ring-rose-500' : '',
		disabled ? 'cursor-not-allowed opacity-50' : '',
		ui?.root,
		className
	)}
>
	{#each normalizedItems as item, i (`${i}-${item.value}`)}
		{const selected = $derived(isSelected(item.value))}
		{const itemDisabled = $derived(disabled || item.disabled)}
		<button
			type="button"
			data-slot="item"
			disabled={itemDisabled}
			onclick={() => handleSelect(item.value)}
			aria-pressed={selected}
			class={cn(
				'relative z-10 inline-flex yaxa-press items-center justify-center rounded-md font-medium transition-all duration-150',
				block ? 'flex-1' : '',
				sizeClasses.item,
				selected
					? 'bg-white font-semibold text-neutral-900 shadow-xs dark:bg-neutral-900 dark:text-neutral-50'
					: 'text-neutral-600 hover:bg-neutral-200/40 hover:text-neutral-900 dark:text-neutral-400 dark:hover:bg-neutral-700/40 dark:hover:text-neutral-100',
				itemDisabled ? 'cursor-not-allowed opacity-50' : 'cursor-pointer',
				ui?.item
			)}
		>
			{#if item.icon}
				<Icon name={item.icon} size={size === 'sm' ? 'xs' : 'sm'} />
			{/if}
			<span>{item.label}</span>
			{#if item.badge}
				<Badge
					size="sm"
					variant={selected ? 'solid' : 'soft'}
					color={selected ? 'primary' : 'neutral'}
					class="ml-0.5 px-1.5 py-0 text-[10px]"
				>
					{item.badge}
				</Badge>
			{/if}
		</button>
	{/each}
</div>
