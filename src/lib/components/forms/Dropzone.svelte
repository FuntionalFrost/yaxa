<script module lang="ts">
	export interface DropzoneSlots {
		root?: string;
		zone?: string;
		icon?: string;
		label?: string;
		description?: string;
		error?: string;
		list?: string;
		item?: string;
	}

	export interface DropzoneProps {
		id?: string;
		name?: string;
		required?: boolean;
		status?: 'default' | 'error' | 'success';
		'aria-label'?: string;
		ariaLabel?: string;
		accept?: string;
		multiple?: boolean;
		maxSize?: number; // in bytes
		disabled?: boolean;
		autoUpload?: boolean;
		endpoint?: string;
		files?: File[];
		label?: string;
		description?: string;
		ui?: DropzoneSlots;
		class?: string;
		onchange?: (files: File[]) => void;
		onsuccess?: (result: { url: string; key?: string }) => void;
		onerror?: (err: string) => void;
	}
</script>

<script lang="ts">
	import Icon from '../elements/Icon.svelte';
	import Button from '../elements/Button.svelte';
	import Progress from '../elements/Progress.svelte';
	import { useUpload } from '#lib/composables/useUpload.svelte.js';
	import { cn } from '#lib/utils/cn.js';
	import { useComponentUi, mergeUi } from '#lib/theme/ui-config.js';
	import { getFormFieldContext } from './form-context';

	let {
		id,
		name,
		required = false,
		status = 'default',
		'aria-label': ariaLabelAttr,
		ariaLabel,
		accept = '*/*',
		multiple = false,
		maxSize = 10 * 1024 * 1024, // 10MB default
		disabled = false,
		autoUpload = false,
		endpoint = '/api/upload',
		files = $bindable([]),
		label = 'Click or drag files here to upload',
		description = 'SVG, PNG, JPG, or PDF (up to 10MB)',
		ui: localUi,
		class: className = '',
		onchange,
		onsuccess,
		onerror
	}: DropzoneProps = $props();

	const getGlobalUi = useComponentUi('dropzone');
	let ui = $derived(mergeUi(getGlobalUi(), localUi));

	const fieldCtx = getFormFieldContext();

	let effectiveId = $derived(id ?? fieldCtx?.id ?? name ?? 'dropzone-file-input');
	let effectiveName = $derived(name ?? fieldCtx?.name ?? 'dropzoneFiles');
	let effectiveRequired = $derived(required || Boolean(fieldCtx?.required));
	let effectiveStatus = $derived(status !== 'default' ? status : (fieldCtx?.status ?? 'default'));
	let ariaInvalid = $derived(effectiveStatus === 'error' || Boolean(fieldCtx?.error));
	let ariaDescribedBy = $derived(
		[fieldCtx?.descriptionId, fieldCtx?.errorId].filter(Boolean).join(' ') || undefined
	);

	let isDragging = $state(false);
	let fileInputEl = $state<HTMLInputElement | null>(null);
	let errorMessage = $state<string | null>(null);

	const uploader = useUpload({
		onSuccess: (res) => {
			if (onsuccess) onsuccess(res);
		},
		onError: (err) => {
			errorMessage = err.message;
			if (onerror) onerror(err.message);
		}
	});

	function formatBytes(bytes: number): string {
		if (bytes === 0) return '0 B';
		const k = 1024;
		const sizes = ['B', 'KB', 'MB', 'GB'];
		const i = Math.floor(Math.log(bytes) / Math.log(k));
		return `${parseFloat((bytes / Math.pow(k, i)).toFixed(1))} ${sizes[i]}`;
	}

	function validateFile(file: File): string | null {
		if (maxSize && file.size > maxSize) {
			return `File "${file.name}" exceeds maximum allowed size of ${formatBytes(maxSize)}`;
		}

		if (accept && accept !== '*/*') {
			const acceptedTypes = accept.split(',').map((t) => t.trim().toLowerCase());
			const fileType = file.type.toLowerCase();
			const fileName = file.name.toLowerCase();

			const isMatch = acceptedTypes.some((pattern) => {
				if (pattern.startsWith('.')) {
					return fileName.endsWith(pattern);
				}
				if (pattern.endsWith('/*')) {
					return fileType.startsWith(pattern.replace('/*', ''));
				}
				return fileType === pattern;
			});

			if (!isMatch) {
				return `File "${file.name}" is not an accepted format (${accept})`;
			}
		}

		return null;
	}

	async function handleFiles(newFileList: FileList | File[]) {
		errorMessage = null;
		const validList: File[] = [];

		for (const file of Array.from(newFileList)) {
			const err = validateFile(file);
			if (err) {
				errorMessage = err;
				if (onerror) onerror(err);
				return;
			}
			validList.push(file);
		}

		if (multiple) {
			files = [...files, ...validList];
		} else {
			files = validList.slice(0, 1);
		}

		if (onchange) onchange(files);

		if (autoUpload && files.length > 0) {
			for (const file of files) {
				await uploader.upload(file, endpoint);
			}
		}
	}

	function handleDragOver(e: DragEvent) {
		e.preventDefault();
		if (disabled) return;
		isDragging = true;
	}

	function handleDragLeave(e: DragEvent) {
		e.preventDefault();
		isDragging = false;
	}

	function handleDrop(e: DragEvent) {
		e.preventDefault();
		isDragging = false;
		if (disabled || !e.dataTransfer?.files) return;
		handleFiles(e.dataTransfer.files);
	}

	function handleInputChange(e: Event) {
		const target = e.target as HTMLInputElement;
		if (target.files) {
			handleFiles(target.files);
		}
	}

	function removeFile(index: number) {
		files = files.filter((_, i) => i !== index);
		if (onchange) onchange(files);
	}
</script>

<div data-slot="root" class={cn('w-full space-y-3', ui?.root, className)}>
	<!-- Dropzone Box -->
	<button
		type="button"
		data-slot="zone"
		class={cn(
			'relative flex min-h-40 w-full flex-col items-center justify-center rounded-2xl border-2 border-dashed p-6 text-center transition-all outline-none',
			isDragging
				? 'border-primary-500 bg-primary-50/50 ring-4 ring-primary-500/10 dark:border-primary-400 dark:bg-primary-950/30'
				: effectiveStatus === 'error'
					? 'border-rose-500 bg-rose-50/30 dark:border-rose-500 dark:bg-rose-950/20'
					: effectiveStatus === 'success'
						? 'border-emerald-500 bg-emerald-50/20 dark:border-emerald-500 dark:bg-emerald-950/20'
						: 'border-neutral-300 bg-neutral-50/50 hover:border-neutral-400 hover:bg-neutral-100/50 dark:border-neutral-700 dark:bg-neutral-900/30 dark:hover:border-neutral-600 dark:hover:bg-neutral-900/60',
			disabled ? 'cursor-not-allowed opacity-50' : 'cursor-pointer',
			ui?.zone
		)}
		ondragover={handleDragOver}
		ondragleave={handleDragLeave}
		ondrop={handleDrop}
		onclick={() => {
			if (!disabled && fileInputEl) fileInputEl.click();
		}}
		aria-disabled={disabled}
		aria-describedby={ariaDescribedBy}
	>
		<input
			id={effectiveId}
			name={effectiveName}
			bind:this={fileInputEl}
			type="file"
			{accept}
			{multiple}
			{disabled}
			required={effectiveRequired}
			aria-label={ariaLabelAttr || ariaLabel || label || 'Upload files'}
			aria-invalid={ariaInvalid || undefined}
			aria-describedby={ariaDescribedBy}
			class="hidden"
			onchange={handleInputChange}
		/>

		<div
			data-slot="icon"
			class={cn(
				'mb-3 flex h-12 w-12 items-center justify-center rounded-full bg-primary-100 text-primary-600 transition-transform group-hover:scale-110 dark:bg-primary-950/80 dark:text-primary-400',
				ui?.icon
			)}
		>
			<Icon name={isDragging ? 'arrow-up-tray' : 'cloud-arrow-up'} class="h-6 w-6" />
		</div>

		<p
			data-slot="label"
			class={cn('text-sm font-semibold text-neutral-800 dark:text-neutral-200', ui?.label)}
		>
			{label}
		</p>
		<p
			data-slot="description"
			class={cn('mt-1 text-xs text-neutral-500 dark:text-neutral-400', ui?.description)}
		>
			{description}
		</p>
	</button>

	<!-- Error Alert -->
	{#if errorMessage}
		<div
			data-slot="error"
			class={cn(
				'flex items-center gap-2 rounded-lg bg-rose-50 p-3 text-xs font-medium text-rose-700 dark:bg-rose-950/40 dark:text-rose-300',
				ui?.error
			)}
		>
			<Icon name="exclamation-circle" class="h-4 w-4 shrink-0" />
			<span>{errorMessage}</span>
		</div>
	{/if}

	<!-- Uploading Progress Bar -->
	{#if uploader.isUploading}
		<div
			class="space-y-1.5 rounded-xl border border-neutral-200 bg-white p-3.5 shadow-xs dark:border-neutral-800 dark:bg-neutral-900"
		>
			<div class="flex items-center justify-between text-xs">
				<span class="font-medium text-neutral-700 dark:text-neutral-300"
					>Uploading to cloud storage...</span
				>
				<span class="font-mono font-bold text-primary-600 dark:text-primary-400"
					>{uploader.progress}%</span
				>
			</div>
			<Progress value={uploader.progress} color="primary" size="sm" />
		</div>
	{/if}

	<!-- File Previews List -->
	{#if files.length > 0}
		<div data-slot="list" class={cn('space-y-2', ui?.list)}>
			{#each files as file, idx (`${idx}-${file.name}`)}
				<div
					data-slot="item"
					class={cn(
						'flex items-center justify-between rounded-xl border border-neutral-200 bg-white p-3 text-xs shadow-xs transition-all dark:border-neutral-800 dark:bg-neutral-900',
						ui?.item
					)}
				>
					<div class="flex items-center gap-2.5 overflow-hidden">
						<div
							class="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-neutral-100 text-neutral-600 dark:bg-neutral-800 dark:text-neutral-300"
						>
							<Icon name="document-text" class="h-4 w-4" />
						</div>
						<div class="truncate">
							<p class="truncate font-semibold text-neutral-900 dark:text-white">{file.name}</p>
							<p class="text-[11px] text-neutral-500">{formatBytes(file.size)}</p>
						</div>
					</div>

					<Button
						variant="ghost"
						size="xs"
						color="neutral"
						onclick={() => removeFile(idx)}
						aria-label="Remove file"
					>
						<Icon name="x-mark" class="h-4 w-4 text-neutral-400 hover:text-rose-500" />
					</Button>
				</div>
			{/each}
		</div>
	{/if}
</div>
