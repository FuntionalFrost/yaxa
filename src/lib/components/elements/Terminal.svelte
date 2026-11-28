<script module lang="ts">
	import { tv, cn, type VariantProps } from '#lib/utils/cn.js';

	export interface TerminalLine {
		command?: string;
		output?: string;
		comment?: string;
		prompt?: string;
	}

	export const terminalVariants = tv({
		base: 'w-full overflow-hidden rounded-xl border border-neutral-800 bg-neutral-950 font-mono shadow-2xl transition-all'
	});

	export interface TerminalSlots {
		root?: string;
		header?: string;
		dots?: string;
		title?: string;
		copyButton?: string;
		body?: string;
		comment?: string;
		command?: string;
		prompt?: string;
		output?: string;
	}

	export type TerminalProps = VariantProps<typeof terminalVariants> & {
		title?: string;
		lines?: TerminalLine[];
		copyable?: boolean;
		ui?: TerminalSlots;
		class?: string;
	};
</script>

<script lang="ts">
	import Icon from './Icon.svelte';
	import { useClipboard } from '#lib/composables/useClipboard.svelte.js';
	import { useComponentUi, mergeUi } from '#lib/theme/ui-config.js';

	let {
		title = 'bash',
		lines = [],
		copyable = true,
		ui: localUi,
		class: className = ''
	}: TerminalProps = $props();

	const getGlobalUi = useComponentUi('terminal');
	let ui = $derived(mergeUi(getGlobalUi(), localUi));

	const clipboard = useClipboard();

	let fullCommandText = $derived(
		lines
			.filter((l) => l.command)
			.map((l) => l.command)
			.join('\n')
	);
</script>

<div data-slot="root" class={cn(terminalVariants({ class: className }), ui?.root)}>
	<!-- Header Bar -->
	<div
		data-slot="header"
		class={cn(
			'flex items-center justify-between border-b border-neutral-800/80 bg-neutral-900/80 px-4 py-2.5',
			ui?.header
		)}
	>
		<!-- Window Control Dots -->
		<div
			data-slot="dots"
			class={cn('flex shrink-0 items-center gap-1.5', ui?.dots)}
			aria-hidden="true"
		>
			<span class="h-3 w-3 rounded-full bg-rose-500/80"></span>
			<span class="h-3 w-3 rounded-full bg-amber-500/80"></span>
			<span class="h-3 w-3 rounded-full bg-emerald-500/80"></span>
		</div>

		<!-- Title -->
		<div
			data-slot="title"
			class={cn('min-w-0 truncate px-2 text-[11px] font-medium text-neutral-400', ui?.title)}
		>
			{title}
		</div>

		<!-- Copy Button -->
		<div class="shrink-0">
			{#if copyable && fullCommandText}
				<button
					type="button"
					data-slot="copyButton"
					onclick={() => clipboard.copy(fullCommandText)}
					class={cn(
						'flex items-center gap-1 rounded-md px-1.5 py-0.5 text-[11px] text-neutral-400 transition-colors hover:bg-neutral-800 hover:text-white',
						ui?.copyButton
					)}
					aria-label="Copy terminal commands"
				>
					{#if clipboard.copied}
						<Icon name="check" size="xs" class="text-emerald-400" />
						<span class="text-emerald-400">Copied</span>
					{:else}
						<Icon name="clipboard" size="xs" />
						<span>Copy</span>
					{/if}
				</button>
			{:else}
				<span class="w-8"></span>
			{/if}
		</div>
	</div>

	<!-- Terminal Body -->
	<div
		data-slot="body"
		class={cn('space-y-2 overflow-x-auto p-4 text-xs leading-relaxed text-neutral-200', ui?.body)}
	>
		{#each lines as line, i (i)}
			{#if line.comment}
				<div data-slot="comment" class={cn('text-neutral-400 select-none', ui?.comment)}>
					# {line.comment}
				</div>
			{/if}

			{#if line.command}
				<div data-slot="command" class={cn('flex items-center gap-2', ui?.command)}>
					<span
						data-slot="prompt"
						class={cn('font-semibold text-emerald-400 select-none', ui?.prompt)}
					>
						{line.prompt || '$'}
					</span>
					<span class="font-medium text-white">{line.command}</span>
				</div>
			{/if}

			{#if line.output}
				<div
					data-slot="output"
					class={cn('pl-4 font-normal whitespace-pre-wrap text-neutral-400', ui?.output)}
				>
					{line.output}
				</div>
			{/if}
		{/each}
	</div>
</div>
