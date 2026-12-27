<script module lang="ts">
	import { tokenizeCode } from './CodeBlock.svelte';

	export type DiffViewMode = 'split' | 'unified';
	export type DiffLineType = 'unchanged' | 'added' | 'removed';

	export interface UnifiedDiffLine {
		type: DiffLineType;
		oldLineNumber?: number;
		newLineNumber?: number;
		text: string;
	}

	export interface SplitDiffSide {
		lineNumber?: number;
		text: string;
		type: DiffLineType | 'empty';
	}

	export interface SplitDiffRow {
		left: SplitDiffSide;
		right: SplitDiffSide;
	}

	export interface CodeDiffSlots {
		root?: string;
		header?: string;
		filename?: string;
		language?: string;
		stats?: string;
		viewToggle?: string;
		viewToggleBtn?: string;
		copyButton?: string;
		body?: string;
		pane?: string;
		paneHeader?: string;
		line?: string;
		lineNumber?: string;
	}

	export interface CodeDiffProps {
		original: string;
		modified: string;
		language?: string;
		filename?: string;
		viewMode?: DiffViewMode;
		showLineNumbers?: boolean;
		themeMode?: 'dark' | 'adaptive';
		ui?: CodeDiffSlots;
		class?: string;
	}

	export function computeDiff(original: string, modified: string) {
		const oldLines = original.split('\n');
		const newLines = modified.split('\n');

		const n = oldLines.length;
		const m = newLines.length;

		// Compute LCS matrix
		const dp: number[][] = Array.from({ length: n + 1 }, () => Array(m + 1).fill(0));

		for (let i = 1; i <= n; i++) {
			for (let j = 1; j <= m; j++) {
				if (oldLines[i - 1] === newLines[j - 1]) {
					dp[i][j] = dp[i - 1][j - 1] + 1;
				} else {
					dp[i][j] = Math.max(dp[i - 1][j], dp[i][j - 1]);
				}
			}
		}

		// Backtrack to find diff operations
		const unified: UnifiedDiffLine[] = [];
		let i = n;
		let j = m;

		const rawOps: { type: DiffLineType; oldIdx?: number; newIdx?: number; text: string }[] = [];

		while (i > 0 || j > 0) {
			if (i > 0 && j > 0 && oldLines[i - 1] === newLines[j - 1]) {
				rawOps.unshift({
					type: 'unchanged',
					oldIdx: i,
					newIdx: j,
					text: oldLines[i - 1]
				});
				i--;
				j--;
			} else if (j > 0 && (i === 0 || dp[i][j - 1] >= dp[i - 1][j])) {
				rawOps.unshift({
					type: 'added',
					newIdx: j,
					text: newLines[j - 1]
				});
				j--;
			} else if (i > 0 && (j === 0 || dp[i][j - 1] < dp[i - 1][j])) {
				rawOps.unshift({
					type: 'removed',
					oldIdx: i,
					text: oldLines[i - 1]
				});
				i--;
			}
		}

		for (const op of rawOps) {
			unified.push({
				type: op.type,
				oldLineNumber: op.oldIdx,
				newLineNumber: op.newIdx,
				text: op.text
			});
		}

		// Build split rows
		const splitRows: SplitDiffRow[] = [];
		let leftPending: UnifiedDiffLine[] = [];
		let rightPending: UnifiedDiffLine[] = [];

		function flushPending() {
			const maxLen = Math.max(leftPending.length, rightPending.length);
			for (let k = 0; k < maxLen; k++) {
				const leftItem = leftPending[k];
				const rightItem = rightPending[k];

				splitRows.push({
					left: leftItem
						? {
								lineNumber: leftItem.oldLineNumber,
								text: leftItem.text,
								type: leftItem.type
							}
						: { text: '', type: 'empty' },
					right: rightItem
						? {
								lineNumber: rightItem.newLineNumber,
								text: rightItem.text,
								type: rightItem.type
							}
						: { text: '', type: 'empty' }
				});
			}
			leftPending = [];
			rightPending = [];
		}

		for (const line of unified) {
			if (line.type === 'unchanged') {
				flushPending();
				splitRows.push({
					left: { lineNumber: line.oldLineNumber, text: line.text, type: 'unchanged' },
					right: { lineNumber: line.newLineNumber, text: line.text, type: 'unchanged' }
				});
			} else if (line.type === 'removed') {
				leftPending.push(line);
			} else if (line.type === 'added') {
				rightPending.push(line);
			}
		}
		flushPending();

		const stats = {
			additions: unified.filter((l) => l.type === 'added').length,
			deletions: unified.filter((l) => l.type === 'removed').length
		};

		return { unified, splitRows, stats };
	}
</script>

<script lang="ts">
	import Button from './Button.svelte';
	import Icon from './Icon.svelte';
	import Badge from './Badge.svelte';
	import { useToast } from '#lib/composables/useToast.svelte.js';
	import { cn } from '#lib/utils/cn.js';
	import { useComponentUi, mergeUi } from '#lib/theme/ui-config.js';

	let {
		original = '',
		modified = '',
		language = 'typescript',
		filename = '',
		viewMode = $bindable('unified'),
		showLineNumbers = true,
		themeMode = 'dark',
		ui: localUi,
		class: className = ''
	}: CodeDiffProps = $props();

	const getGlobalUi = useComponentUi('codeDiff');
	let ui = $derived(mergeUi(getGlobalUi(), localUi));

	let copied = $state(false);
	const toast = useToast();

	let diffData = $derived(computeDiff(original.trim(), modified.trim()));
	let isAdaptive = $derived(themeMode === 'adaptive');

	function copyModified() {
		if (typeof navigator !== 'undefined' && navigator.clipboard) {
			navigator.clipboard.writeText(modified);
			copied = true;
			toast.success('Modified code copied', filename || `${language.toUpperCase()} diff`);
			setTimeout(() => {
				copied = false;
			}, 2000);
		}
	}

	const ADAPTIVE_DIFF_TOKEN_CLASSES: Record<string, string> = {
		rune: 'font-bold text-amber-800 dark:text-amber-300',
		keyword: 'font-semibold text-primary-800 dark:text-primary-300',
		string: 'text-emerald-800 dark:text-emerald-300',
		comment: 'text-neutral-700 italic dark:text-neutral-300',
		tag: 'font-semibold text-rose-800 dark:text-rose-300',
		directive: 'font-medium text-amber-800 dark:text-amber-300',
		attr: 'text-amber-800 dark:text-amber-300',
		function: 'text-sky-800 dark:text-sky-300',
		macro: 'font-semibold text-indigo-800 dark:text-indigo-300',
		decorator: 'text-purple-800 dark:text-purple-300',
		number: 'text-purple-800 dark:text-purple-300',
		punctuation: 'text-neutral-700 dark:text-neutral-300'
	};

	const DARK_DIFF_TOKEN_CLASSES: Record<string, string> = {
		rune: 'font-bold text-amber-300',
		keyword: 'font-semibold text-primary-300',
		string: 'text-emerald-300',
		comment: 'text-neutral-300 italic',
		tag: 'font-semibold text-rose-300',
		directive: 'font-medium text-amber-300',
		attr: 'text-amber-300',
		function: 'text-sky-300',
		macro: 'font-semibold text-indigo-300',
		decorator: 'text-purple-300',
		number: 'text-purple-300',
		punctuation: 'text-neutral-300'
	};

	function getTokenClass(type: string, adaptive: boolean): string {
		return (adaptive ? ADAPTIVE_DIFF_TOKEN_CLASSES[type] : DARK_DIFF_TOKEN_CLASSES[type]) ?? '';
	}

	function diffRowClass(type: string, adaptive: boolean): string {
		if (type === 'added') {
			return adaptive
				? 'bg-emerald-500/15 text-emerald-950 dark:bg-emerald-950/40 dark:text-emerald-200'
				: 'bg-emerald-950/50 text-emerald-200';
		}
		if (type === 'removed') {
			return adaptive
				? 'bg-rose-500/15 text-rose-950 dark:bg-rose-950/40 dark:text-rose-200'
				: 'bg-rose-950/50 text-rose-200';
		}
		if (type === 'empty') {
			return adaptive ? 'bg-neutral-100/40 dark:bg-neutral-900/30' : 'bg-neutral-900/30';
		}
		return adaptive
			? 'hover:bg-neutral-100/50 dark:hover:bg-neutral-900/40'
			: 'hover:bg-neutral-900/40';
	}
</script>

{#snippet renderDiffTokens(text: string)}
	{const tokenized = $derived(tokenizeCode(text || ' ', language)[0])}
	{#each tokenized as token, tIdx (tIdx)}
		{const cls = $derived(getTokenClass(token.type, isAdaptive))}
		{#if cls}<span class={cls}>{token.text}</span>{:else}<span>{token.text}</span>{/if}
	{/each}
{/snippet}

<div
	data-slot="root"
	class={cn(
		'not-prose my-4 overflow-hidden rounded-xl border transition-all',
		isAdaptive
			? 'border-neutral-200 bg-neutral-50 shadow-xs dark:border-neutral-800 dark:bg-neutral-950'
			: 'border-neutral-800 bg-neutral-950 shadow-md',
		className,
		ui?.root
	)}
>
	<!-- Header Bar -->
	<div
		data-slot="header"
		class={cn(
			'flex flex-wrap items-center justify-between gap-2 border-b px-4 py-2 font-mono text-xs',
			isAdaptive
				? 'border-neutral-200 bg-neutral-100/80 text-neutral-600 dark:border-neutral-800 dark:bg-neutral-900/80 dark:text-neutral-400'
				: 'border-neutral-800 bg-neutral-900/80 text-neutral-400',
			ui?.header
		)}
	>
		<div class="flex items-center gap-2">
			{#if filename}
				<span
					data-slot="filename"
					class={cn(
						'flex items-center gap-1.5 font-medium',
						isAdaptive ? 'text-neutral-800 dark:text-neutral-200' : 'text-neutral-200',
						ui?.filename
					)}
				>
					<Icon name="code" size="xs" class="text-primary-500" />
					{filename}
				</span>
			{:else}
				<span
					data-slot="language"
					class={cn(
						'rounded px-1.5 py-0.5 text-[10px] font-bold tracking-wider uppercase',
						isAdaptive
							? 'bg-neutral-200 text-neutral-700 dark:bg-neutral-800 dark:text-neutral-300'
							: 'bg-neutral-800 text-neutral-400',
						ui?.language
					)}
				>
					{language}
				</span>
			{/if}

			<div data-slot="stats" class={cn('flex items-center gap-1.5 pl-2', ui?.stats)}>
				{#if diffData.stats.additions > 0}
					<Badge variant="soft" color="success" size="xs">
						+{diffData.stats.additions}
					</Badge>
				{/if}
				{#if diffData.stats.deletions > 0}
					<Badge variant="soft" color="error" size="xs">
						-{diffData.stats.deletions}
					</Badge>
				{/if}
			</div>
		</div>

		<div class="flex items-center gap-2">
			<!-- View Mode Toggle -->
			<div
				data-slot="viewToggle"
				class={cn(
					'flex items-center rounded-lg border border-neutral-200 bg-white p-0.5 dark:border-neutral-800 dark:bg-neutral-900',
					ui?.viewToggle
				)}
			>
				<button
					type="button"
					data-slot="viewToggleBtn"
					onclick={() => (viewMode = 'unified')}
					class={cn(
						'rounded px-2 py-0.5 text-[11px] font-medium transition-colors',
						viewMode === 'unified'
							? 'bg-primary-600 text-white shadow-xs'
							: 'text-neutral-600 hover:text-neutral-900 dark:text-neutral-400 dark:hover:text-white',
						ui?.viewToggleBtn
					)}
				>
					Unified
				</button>
				<button
					type="button"
					data-slot="viewToggleBtn"
					onclick={() => (viewMode = 'split')}
					class={cn(
						'rounded px-2 py-0.5 text-[11px] font-medium transition-colors',
						viewMode === 'split'
							? 'bg-primary-600 text-white shadow-xs'
							: 'text-neutral-600 hover:text-neutral-900 dark:text-neutral-400 dark:hover:text-white',
						ui?.viewToggleBtn
					)}
				>
					Split
				</button>
			</div>

			<Button
				data-slot="copyButton"
				size="xs"
				variant="ghost"
				onclick={copyModified}
				class={cn(
					'h-6 px-2 text-xs',
					isAdaptive
						? 'text-neutral-600 hover:text-neutral-900 dark:text-neutral-400 dark:hover:text-white'
						: 'text-neutral-400 hover:text-white',
					ui?.copyButton
				)}
				aria-label="Copy modified code"
			>
				<Icon name={copied ? 'check' : 'copy'} size="xs" class="mr-1" />
				{copied ? 'Copied' : 'Copy'}
			</Button>
		</div>
	</div>

	<!-- Diff Body -->
	{#if viewMode === 'unified'}
		<!-- Unified View -->
		<!-- svelte-ignore a11y_no_noninteractive_tabindex -->
		<pre
			data-slot="body"
			role="region"
			aria-label={filename ? `${filename} diff` : 'Code diff'}
			tabindex={0}
			class={cn(
				'overflow-x-auto p-2 font-mono text-xs leading-relaxed focus-visible:ring-2 focus-visible:ring-[var(--yaxa-ring)] focus-visible:outline-none focus-visible:ring-inset',
				isAdaptive ? 'text-neutral-800 dark:text-neutral-200' : 'text-neutral-200',
				ui?.body
			)}><code
				>{#each diffData.unified as line, idx (idx)}<div
						data-slot="line"
						class={cn(
							'flex w-full items-center font-mono transition-colors',
							diffRowClass(line.type, isAdaptive),
							ui?.line
						)}>{#if showLineNumbers}<div
								data-slot="lineNumber"
								class={cn(
									'flex w-16 shrink-0 text-right text-[11px] select-none',
									isAdaptive ? 'text-neutral-700 dark:text-neutral-300' : 'text-neutral-300',
									ui?.lineNumber
								)}>
							<span class="w-8 pr-2">{line.type === 'added' ? '' : (line.oldLineNumber ?? '')}</span>
							<span class="w-8 pr-2">{line.type === 'removed' ? '' : (line.newLineNumber ?? '')}</span>
						</div>{/if}<span
							class="w-5 shrink-0 text-center font-bold select-none {line.type === 'added'
								? 'text-emerald-700 dark:text-emerald-300'
								: line.type === 'removed'
									? 'text-rose-700 dark:text-rose-300'
									: 'opacity-0'}"
							>{line.type === 'added' ? '+' : line.type === 'removed' ? '-' : ' '}</span
						><span class="flex-1 overflow-x-auto px-1 whitespace-pre"
							>{@render renderDiffTokens(line.text)}</span
						></div>{/each}</code
			></pre>
	{:else}
		<!-- Split Side-by-Side View -->
		<div
			data-slot="body"
			class={cn(
				'grid grid-cols-1 divide-y divide-neutral-200 overflow-x-auto p-2 font-mono text-xs leading-relaxed md:grid-cols-2 md:divide-x md:divide-y-0 dark:divide-neutral-800',
				isAdaptive ? 'text-neutral-800 dark:text-neutral-200' : 'text-neutral-200',
				ui?.body
			)}
		>
			<!-- Left (Original / Removed) -->
			<div data-slot="pane" class={cn('space-y-0.5 pr-1', ui?.pane)}>
				<div
					data-slot="paneHeader"
					class={cn(
						'border-b border-neutral-200 px-2 py-1 text-[11px] font-bold uppercase select-none dark:border-neutral-800',
						isAdaptive ? 'text-neutral-600 dark:text-neutral-400' : 'text-neutral-400',
						ui?.paneHeader
					)}
				>
					Original (Before)
				</div>
				{#each diffData.splitRows as row, idx (idx)}
					<div
						data-slot="line"
						class={cn(
							'flex w-full items-center',
							diffRowClass(row.left.type, isAdaptive),
							ui?.line
						)}
					>
						{#if showLineNumbers}
							<span
								data-slot="lineNumber"
								class={cn(
									'w-8 shrink-0 pr-2 text-right text-[11px] select-none',
									isAdaptive ? 'text-neutral-700 dark:text-neutral-300' : 'text-neutral-300',
									ui?.lineNumber
								)}
							>
								{row.left.lineNumber ?? ''}
							</span>
						{/if}
						<span
							class="w-4 shrink-0 text-center font-bold select-none {row.left.type === 'removed'
								? 'text-rose-700 dark:text-rose-300'
								: 'opacity-0'}"
						>
							{row.left.type === 'removed' ? '-' : ' '}
						</span>
						<span class="flex-1 overflow-x-auto px-1 whitespace-pre">
							{@render renderDiffTokens(row.left.text)}
						</span>
					</div>
				{/each}
			</div>

			<!-- Right (Modified / Added) -->
			<div data-slot="pane" class={cn('space-y-0.5 pl-1', ui?.pane)}>
				<div
					data-slot="paneHeader"
					class={cn(
						'border-b border-neutral-200 px-2 py-1 text-[11px] font-bold uppercase select-none dark:border-neutral-800',
						isAdaptive ? 'text-neutral-600 dark:text-neutral-400' : 'text-neutral-400',
						ui?.paneHeader
					)}
				>
					Modified (After)
				</div>
				{#each diffData.splitRows as row, idx (idx)}
					<div
						data-slot="line"
						class={cn(
							'flex w-full items-center',
							diffRowClass(row.right.type, isAdaptive),
							ui?.line
						)}
					>
						{#if showLineNumbers}
							<span
								data-slot="lineNumber"
								class={cn(
									'w-8 shrink-0 pr-2 text-right text-[11px] select-none',
									isAdaptive ? 'text-neutral-700 dark:text-neutral-300' : 'text-neutral-300',
									ui?.lineNumber
								)}
							>
								{row.right.lineNumber ?? ''}
							</span>
						{/if}
						<span
							class="w-4 shrink-0 text-center font-bold select-none {row.right.type === 'added'
								? 'text-emerald-700 dark:text-emerald-300'
								: 'opacity-0'}"
						>
							{row.right.type === 'added' ? '+' : ' '}
						</span>
						<span class="flex-1 overflow-x-auto px-1 whitespace-pre">
							{@render renderDiffTokens(row.right.text)}
						</span>
					</div>
				{/each}
			</div>
		</div>
	{/if}
</div>
