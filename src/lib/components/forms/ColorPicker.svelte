<script module lang="ts">
	export interface ColorPickerSlots {
		root?: string;
		trigger?: string;
		swatches?: string;
		swatch?: string;
		content?: string;
		input?: string;
	}

	export interface ColorPickerProps {
		id?: string;
		name?: string;
		label?: string;
		'aria-label'?: string;
		ariaLabel?: string;
		value?: string;
		presets?: string[];
		disabled?: boolean;
		required?: boolean;
		status?: 'default' | 'error' | 'success';
		inline?: boolean;
		ui?: ColorPickerSlots;
		class?: string;
	}
</script>

<script lang="ts">
	import Popover from '../overlays/Popover.svelte';
	import Icon from '../elements/Icon.svelte';
	import { cn } from '#lib/utils/cn.js';
	import { useComponentUi, mergeUi } from '#lib/theme/ui-config.js';
	import { getFormFieldContext } from './form-context';

	const defaultPresets = [
		'#ff3e00', // Svelte Flame
		'#f59e0b', // Amber
		'#10b981', // Emerald
		'#0ea5e9', // Sky
		'#8b5cf6', // Violet
		'#f43f5e', // Rose
		'#64748b', // Slate
		'#18181b', // Dark
		'#ffffff' // White
	];

	let {
		id,
		name,
		label,
		'aria-label': ariaLabelAttr,
		ariaLabel,
		value = $bindable('#ff3e00'),
		presets = defaultPresets,
		disabled = false,
		required = false,
		status = 'default',
		inline = false,
		ui: localUi,
		class: className = ''
	}: ColorPickerProps = $props();

	const getGlobalUi = useComponentUi('colorPicker');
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
	let effectiveAriaLabel = $derived(
		ariaLabelAttr || ariaLabel || label || fieldCtx?.name || 'Hex color code'
	);

	let popoverOpen = $state(false);
</script>

{#if inline}
	<div
		data-slot="root"
		class={cn(
			'inline-flex flex-col gap-3 rounded-xl border bg-white p-3 shadow-xs dark:bg-neutral-900',
			effectiveStatus === 'error'
				? 'border-rose-500 dark:border-rose-500'
				: effectiveStatus === 'success'
					? 'border-emerald-500 dark:border-emerald-500'
					: 'border-neutral-200 dark:border-neutral-800',
			ui?.root,
			className
		)}
	>
		<!-- Swatches Grid -->
		<div data-slot="swatches" class={cn('grid grid-cols-5 gap-1.5', ui?.swatches)}>
			{#each presets as hex, i (`${i}-${hex}`)}
				<button
					type="button"
					data-slot="swatch"
					{disabled}
					onclick={() => (value = hex)}
					class={cn(
						'h-6 w-6 rounded-md border border-neutral-300/40 transition-transform hover:scale-110',
						value.toLowerCase() === hex.toLowerCase()
							? 'scale-105 ring-2 ring-primary-500 ring-offset-2 ring-offset-white dark:ring-offset-neutral-900'
							: '',
						ui?.swatch
					)}
					style="background-color: {hex};"
					title={hex}
					aria-label="Select color {hex}"
				></button>
			{/each}
		</div>

		<!-- Custom Hex & Native Color input -->
		<div class="flex items-center gap-2 border-t border-neutral-200 pt-2 dark:border-neutral-800">
			<label
				class="relative flex h-7 w-7 shrink-0 cursor-pointer items-center justify-center overflow-hidden rounded-md border border-neutral-300 dark:border-neutral-700"
				style="background-color: {value};"
			>
				<input
					id={effectiveId
						? `${effectiveId}-color`
						: effectiveName
							? `${effectiveName}-color`
							: undefined}
					name={effectiveName ? `${effectiveName}-color` : 'colorPickerValue'}
					type="color"
					bind:value
					{disabled}
					class="absolute inset-0 h-full w-full cursor-pointer opacity-0"
					aria-label={ariaLabelAttr || ariaLabel || label || 'Pick color'}
				/>
			</label>
			<input
				data-slot="input"
				id={effectiveId}
				name={effectiveName || 'colorHex'}
				type="text"
				bind:value
				{disabled}
				required={effectiveRequired}
				placeholder="#ff3e00"
				aria-label={effectiveAriaLabel}
				aria-invalid={ariaInvalid || undefined}
				aria-describedby={ariaDescribedBy}
				class={cn(
					'h-8 w-full rounded-md border border-neutral-200 bg-neutral-50 px-2.5 font-mono text-sm text-neutral-800 focus:border-primary-500 focus:outline-none dark:border-neutral-800 dark:bg-neutral-950 dark:text-neutral-200',
					ui?.input
				)}
			/>
		</div>
	</div>
{:else}
	<span data-slot="root" class={cn('inline-block', ui?.root)}>
		<Popover bind:open={popoverOpen} ui={{ trigger: ui?.trigger }}>
			{#snippet trigger()}
				<span
					aria-disabled={disabled || undefined}
					aria-invalid={ariaInvalid || undefined}
					aria-describedby={ariaDescribedBy}
					class={cn(
						'inline-flex items-center gap-2 rounded-lg border bg-white px-3 py-1.5 text-sm font-medium text-neutral-700 transition dark:bg-neutral-900 dark:text-neutral-300',
						effectiveStatus === 'error'
							? 'border-rose-500 dark:border-rose-500'
							: effectiveStatus === 'success'
								? 'border-emerald-500 dark:border-emerald-500'
								: 'border-neutral-200 hover:border-neutral-300 dark:border-neutral-800 dark:hover:border-neutral-700',
						disabled ? 'pointer-events-none opacity-50' : '',
						className
					)}
				>
					<span
						class="h-4 w-4 rounded border border-neutral-300/40"
						style="background-color: {value};"
					></span>
					<span class="font-mono">{value}</span>
					<Icon name="chevron-down" size="xs" class="text-neutral-400" />
				</span>
			{/snippet}

			<div data-slot="content" class={cn('w-48 space-y-3 p-3', ui?.content)}>
				<div class="text-xs font-semibold text-neutral-500 dark:text-neutral-400">
					Color Swatches
				</div>
				<!-- Swatches Grid -->
				<div data-slot="swatches" class={cn('grid grid-cols-5 gap-1.5', ui?.swatches)}>
					{#each presets as hex, i (`${i}-${hex}`)}
						<button
							type="button"
							data-slot="swatch"
							onclick={() => {
								value = hex;
								popoverOpen = false;
							}}
							class={cn(
								'h-6 w-6 rounded-md border border-neutral-300/40 transition-transform hover:scale-110',
								value.toLowerCase() === hex.toLowerCase()
									? 'scale-105 ring-2 ring-primary-500 ring-offset-2 ring-offset-white dark:ring-offset-neutral-900'
									: '',
								ui?.swatch
							)}
							style="background-color: {hex};"
							title={hex}
							aria-label="Select color {hex}"
						></button>
					{/each}
				</div>

				<!-- Custom Hex & Native Color input -->
				<div
					class="flex items-center gap-2 border-t border-neutral-200 pt-2 dark:border-neutral-800"
				>
					<label
						class="relative flex h-8 w-8 shrink-0 cursor-pointer items-center justify-center overflow-hidden rounded-md border border-neutral-300 dark:border-neutral-700"
						style="background-color: {value};"
					>
						<input
							id={effectiveId
								? `${effectiveId}-popover-color`
								: effectiveName
									? `${effectiveName}-popover-color`
									: undefined}
							name={effectiveName ? `${effectiveName}-popover-color` : 'colorPickerValue'}
							type="color"
							bind:value
							class="absolute inset-0 h-full w-full cursor-pointer opacity-0"
							aria-label={ariaLabelAttr || ariaLabel || label || 'Pick color'}
						/>
					</label>
					<input
						data-slot="input"
						id={effectiveId}
						name={effectiveName || 'colorHex'}
						type="text"
						bind:value
						required={effectiveRequired}
						placeholder="#ff3e00"
						aria-label={effectiveAriaLabel}
						aria-invalid={ariaInvalid || undefined}
						aria-describedby={ariaDescribedBy}
						class={cn(
							'h-8 w-full rounded-md border border-neutral-200 bg-neutral-50 px-2.5 font-mono text-sm text-neutral-800 focus:border-primary-500 focus:outline-none dark:border-neutral-800 dark:bg-neutral-950 dark:text-neutral-200',
							ui?.input
						)}
					/>
				</div>
			</div>
		</Popover>
	</span>
{/if}
