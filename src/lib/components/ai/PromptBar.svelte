<script module lang="ts">
	export interface SlashCommand {
		name: string;
		description: string;
		icon?: string;
	}

	export interface PromptBarSlots {
		root?: string;
		commands?: string;
		command?: string;
		container?: string;
		attachments?: string;
		attachment?: string;
		input?: string;
		toolbar?: string;
		actions?: string;
		submit?: string;
	}

	export interface PromptBarProps {
		value?: string;
		placeholder?: string;
		loading?: boolean;
		disabled?: boolean;
		maxHeight?: number;
		attachments?: File[];
		commands?: SlashCommand[];
		audioRecording?: boolean;
		ui?: PromptBarSlots;
		class?: string;
		onsubmit?: (text: string, files?: File[]) => void;
		onstop?: () => void;
		ontoggleAudio?: () => void;
	}
</script>

<script lang="ts">
	import { fromAction } from 'svelte/attachments';
	import { autosize } from '../../actions';
	import Button from '../elements/Button.svelte';
	import Icon from '../elements/Icon.svelte';
	import { cn } from '#lib/utils/cn.js';
	import { useComponentUi, mergeUi } from '#lib/theme/ui-config.js';

	let {
		value = $bindable(''),
		placeholder = 'Ask anything or type / for commands...',
		loading = false,
		disabled = false,
		maxHeight = 200,
		attachments = $bindable([]),
		commands = [
			{ name: '/explain', description: 'Explain this concept simply' },
			{ name: '/fix', description: 'Debug and fix the provided code' },
			{ name: '/summarize', description: 'Summarize key points' }
		],
		audioRecording = $bindable(false),
		ui: localUi,
		class: className = '',
		onsubmit,
		onstop,
		ontoggleAudio
	}: PromptBarProps = $props();

	const getGlobalUi = useComponentUi('promptBar');
	let ui = $derived(mergeUi(getGlobalUi() as PromptBarSlots | undefined, localUi));

	let fileInputEl: HTMLInputElement | null = $state(null);
	let selectedCommandIdx = $state(0);
	let dismissedQuery = $state('');

	let filteredCommands = $derived.by(() => {
		if (!value.startsWith('/')) return [];
		const query = value.slice(1).toLowerCase();
		return commands.filter(
			(cmd) =>
				cmd.name.slice(1).toLowerCase().includes(query) ||
				cmd.description.toLowerCase().includes(query)
		);
	});

	let showCommands = $derived(
		value.startsWith('/') &&
			filteredCommands.length > 0 &&
			dismissedQuery !== value &&
			!value.includes(' ')
	);

	function handleKeydown(e: KeyboardEvent) {
		if (showCommands) {
			if (e.key === 'ArrowDown') {
				e.preventDefault();
				selectedCommandIdx = (selectedCommandIdx + 1) % filteredCommands.length;
				return;
			}
			if (e.key === 'ArrowUp') {
				e.preventDefault();
				selectedCommandIdx =
					(selectedCommandIdx - 1 + filteredCommands.length) % filteredCommands.length;
				return;
			}
			if (e.key === 'Enter' || e.key === 'Tab') {
				e.preventDefault();
				selectCommand(filteredCommands[selectedCommandIdx]);
				return;
			}
			if (e.key === 'Escape') {
				dismissedQuery = value;
				return;
			}
		}

		if (e.key === 'Enter' && !e.shiftKey) {
			e.preventDefault();
			handleSubmit();
		}
	}

	function handleSubmit() {
		if (loading) {
			if (onstop) onstop();
			return;
		}

		if ((!value.trim() && attachments.length === 0) || disabled) return;

		if (onsubmit) {
			onsubmit(value.trim(), attachments);
		}

		value = '';
		attachments = [];
		dismissedQuery = '';
	}

	function triggerFileUpload() {
		fileInputEl?.click();
	}

	function handleFileChange(e: Event) {
		const target = e.target as HTMLInputElement;
		if (target.files) {
			attachments = [...attachments, ...Array.from(target.files)];
			target.value = '';
		}
	}

	function removeAttachment(index: number) {
		attachments = attachments.filter((_, i) => i !== index);
	}

	function selectCommand(cmd: SlashCommand) {
		value = `${cmd.name} `;
		dismissedQuery = '';
	}
</script>

<div data-slot="root" class={cn('relative w-full', className, ui?.root)}>
	<!-- Slash Command Autocomplete Menu -->
	{#if showCommands}
		<div
			data-slot="commands"
			class={cn(
				'absolute bottom-full left-0 mb-2 w-full max-w-sm overflow-hidden rounded-xl border border-neutral-200 bg-white p-1.5 shadow-xl dark:border-neutral-800 dark:bg-neutral-900',
				ui?.commands
			)}
		>
			<div class="px-2.5 py-1 text-[11px] font-semibold text-neutral-400 uppercase">
				Quick Commands
			</div>
			{#each filteredCommands as cmd, i (cmd.name)}
				<button
					type="button"
					data-slot="command"
					onclick={() => selectCommand(cmd)}
					class={cn(
						'flex w-full items-center justify-between rounded-lg px-2.5 py-1.5 text-left text-xs transition-colors',
						i === selectedCommandIdx
							? 'bg-primary-50 text-primary-900 dark:bg-primary-950/60 dark:text-primary-100'
							: 'text-neutral-700 hover:bg-neutral-100 dark:text-neutral-300 dark:hover:bg-neutral-800/60',
						ui?.command
					)}
				>
					<div class="flex min-w-0 items-center gap-2">
						<span class="shrink-0 font-mono font-medium">{cmd.name}</span>
						<span class="truncate text-neutral-500">{cmd.description}</span>
					</div>
					<Icon name="corner-down-left" size="xs" class="shrink-0 text-neutral-400" />
				</button>
			{/each}
		</div>
	{/if}

	<!-- Hidden File Input -->
	<input
		type="file"
		multiple
		bind:this={fileInputEl}
		onchange={handleFileChange}
		class="hidden"
		aria-label="Upload file attachments"
	/>

	<!-- Main Input Container -->
	<div
		data-slot="container"
		class={cn(
			'flex flex-col rounded-2xl border border-neutral-200 bg-white p-2.5 shadow-md transition-all focus-within:border-primary-500 focus-within:ring-2 focus-within:ring-primary-500/20 dark:border-neutral-800 dark:bg-neutral-900',
			ui?.container
		)}
	>
		<!-- Attached Files List -->
		{#if attachments.length > 0}
			<div
				data-slot="attachments"
				class={cn('mb-2 flex flex-wrap gap-1.5 px-1.5 pt-1', ui?.attachments)}
			>
				{#each attachments as file, idx (file.name + idx)}
					<div
						data-slot="attachment"
						class={cn(
							'flex items-center gap-1.5 rounded-lg border border-neutral-200 bg-neutral-50 px-2 py-1 text-xs text-neutral-700 dark:border-neutral-800 dark:bg-neutral-800 dark:text-neutral-200',
							ui?.attachment
						)}
					>
						<Icon name="paperclip" size="xs" class="text-neutral-400" />
						<span class="max-w-35 truncate">{file.name}</span>
						<button
							type="button"
							onclick={() => removeAttachment(idx)}
							class="rounded p-1 text-neutral-400 hover:text-rose-500"
							aria-label="Remove attachment"
						>
							<Icon name="x" size="xs" />
						</button>
					</div>
				{/each}
			</div>
		{/if}

		<!-- Textarea -->
		<textarea
			data-slot="input"
			bind:value
			{placeholder}
			{disabled}
			rows={1}
			onkeydown={handleKeydown}
			{@attach fromAction(autosize, () => ({ maxHeight }))}
			class={cn(
				'w-full resize-none bg-transparent px-2 py-1.5 text-sm text-neutral-900 placeholder:text-neutral-400 focus:outline-none dark:text-white',
				ui?.input
			)}></textarea>

		<!-- Bottom Toolbar Actions -->
		<div data-slot="toolbar" class={cn('mt-2 flex items-center justify-between pt-1', ui?.toolbar)}>
			<div data-slot="actions" class={cn('flex items-center gap-1', ui?.actions)}>
				<!-- File Attachment Button -->
				<Button
					type="button"
					variant="ghost"
					size="xs"
					onclick={triggerFileUpload}
					class="h-8 w-8 rounded-lg p-0 text-neutral-500 hover:text-neutral-900 dark:text-neutral-400 dark:hover:text-white"
					aria-label="Attach files"
					title="Attach files"
				>
					<Icon name="paperclip" size="sm" />
				</Button>

				<!-- Audio / Mic Toggle Button -->
				<Button
					type="button"
					variant="ghost"
					size="xs"
					onclick={() => {
						audioRecording = !audioRecording;
						if (ontoggleAudio) ontoggleAudio();
					}}
					class={cn(
						'h-8 w-8 rounded-lg p-0',
						audioRecording
							? 'text-rose-500 hover:bg-rose-50 dark:hover:bg-rose-950/40'
							: 'text-neutral-500 hover:text-neutral-900 dark:text-neutral-400 dark:hover:text-white'
					)}
					aria-label={audioRecording ? 'Stop voice recording' : 'Voice prompt'}
					title={audioRecording ? 'Stop voice recording' : 'Voice prompt'}
				>
					{#if audioRecording}
						<Icon name="mic-off" size="sm" class="animate-pulse text-rose-500" />
					{:else}
						<Icon name="mic" size="sm" />
					{/if}
				</Button>
			</div>

			<div class="flex items-center gap-2">
				<span class="hidden text-[11px] text-neutral-400 sm:inline-block">
					<kbd
						class="rounded border border-neutral-200 bg-neutral-100 px-1 py-0.5 text-[10px] dark:border-neutral-800 dark:bg-neutral-800"
					>
						↵
					</kbd> to send
				</span>

				<!-- Submit or Stop Button -->
				<Button
					type="button"
					data-slot="submit"
					variant="solid"
					size="xs"
					onclick={handleSubmit}
					disabled={!loading && !value.trim() && attachments.length === 0}
					class={cn('h-8 rounded-lg px-3 transition-transform active:scale-95', ui?.submit)}
				>
					{#if loading}
						<Icon name="square" size="xs" class="mr-1 fill-current" />
						Stop
					{:else}
						<Icon name="arrow-up" size="sm" />
					{/if}
				</Button>
			</div>
		</div>
	</div>
</div>
