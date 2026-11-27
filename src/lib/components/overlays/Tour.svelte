<script module lang="ts">
	import { tv, cn, type VariantProps } from '#lib/utils/cn.js';

	export type TourPlacement = 'top' | 'bottom' | 'left' | 'right' | 'center';

	export interface TourStep {
		id?: string;
		/** Optional CSS selector for the target element to spotlight */
		target?: string;
		title: string;
		description: string;
		badge?: string;
		placement?: TourPlacement;
	}

	export const tourVariants = tv({
		slots: {
			backdrop: 'fixed inset-0 z-50 bg-neutral-950/55 backdrop-blur-[1px] transition-opacity',
			spotlight:
				'pointer-events-none fixed z-50 rounded-xl ring-2 ring-primary-500 ring-offset-2 ring-offset-transparent shadow-[0_0_0_9999px_rgba(9,9,11,0.45)] transition-all duration-200',
			popover:
				'yaxa-surface-elevated fixed z-50 w-[min(22rem,calc(100vw-2rem))] rounded-2xl border border-neutral-200 bg-white p-5 shadow-2xl dark:border-neutral-800 dark:bg-neutral-900',
			header: 'flex items-start justify-between gap-2',
			badge:
				'inline-flex items-center rounded-md bg-primary-50 px-2 py-0.5 text-[11px] font-semibold text-primary-700 dark:bg-primary-950/60 dark:text-primary-300',
			title: 'mt-1.5 text-base font-bold text-neutral-900 dark:text-white',
			description: 'mt-1.5 text-xs leading-relaxed text-neutral-600 dark:text-neutral-400',
			footer:
				'mt-5 flex flex-wrap items-center justify-between gap-3 border-t border-neutral-100 pt-3.5 dark:border-neutral-800',
			progress: 'flex items-center gap-1.5 text-[11px] font-medium text-neutral-500',
			actions: 'flex items-center gap-2'
		}
	});

	export type TourVariants = VariantProps<typeof tourVariants>;
	export type TourSlots = keyof typeof tourVariants.slots;

	export interface TourProps {
		open?: boolean;
		steps: TourStep[];
		currentStep?: number;
		showProgress?: boolean;
		allowSkip?: boolean;
		closeOnEscape?: boolean;
		nextLabel?: string;
		prevLabel?: string;
		finishLabel?: string;
		skipLabel?: string;
		oncomplete?: () => void;
		onskip?: () => void;
		onstepchange?: (index: number) => void;
		ui?: Partial<Record<TourSlots, string>>;
		class?: string;
	}
</script>

<script lang="ts">
	import Icon from '../elements/Icon.svelte';
	import Button from '../elements/Button.svelte';
	import { useComponentUi, mergeUi } from '#lib/theme/ui-config.js';

	let {
		open = $bindable(false),
		steps = [],
		currentStep = $bindable(0),
		showProgress = true,
		allowSkip = true,
		closeOnEscape = true,
		nextLabel = 'Next',
		prevLabel = 'Back',
		finishLabel = 'Finish',
		skipLabel = 'Skip',
		oncomplete,
		onskip,
		onstepchange,
		ui: localUi,
		class: className = ''
	}: TourProps = $props();

	const getGlobalUi = useComponentUi('tour');
	let ui = $derived(mergeUi(getGlobalUi(), localUi));

	const uid = $props.id();
	const slots = tourVariants();

	const activeStep = $derived(steps[currentStep] ?? null);
	const isFirstStep = $derived(currentStep <= 0);
	const isLastStep = $derived(currentStep >= steps.length - 1);

	let viewportTick = $state(0);

	const targetRect = $derived.by(() => {
		void viewportTick;
		if (!open || !activeStep?.target || typeof document === 'undefined') {
			return null;
		}
		if (activeStep.placement === 'center') {
			return null;
		}
		const el = document.querySelector(activeStep.target);
		if (!el) {
			return null;
		}
		const rect = el.getBoundingClientRect();
		if (rect.width === 0 && rect.height === 0) {
			return null;
		}
		const pad = 6;
		return {
			top: Math.max(4, rect.top - pad),
			left: Math.max(4, rect.left - pad),
			width: rect.width + pad * 2,
			height: rect.height + pad * 2
		};
	});

	function syncScrollTarget() {
		return () => {
			if (!open || !activeStep?.target || activeStep.placement === 'center') return;
			if (typeof document === 'undefined') return;
			const el = document.querySelector(activeStep.target);
			if (el && typeof el.scrollIntoView === 'function') {
				el.scrollIntoView({ block: 'nearest', behavior: 'smooth' });
			}
		};
	}

	const popoverStyle = $derived.by(() => {
		if (!targetRect || typeof window === 'undefined') {
			return 'top: 50%; left: 50%; transform: translate(-50%, -50%);';
		}

		const vw = window.innerWidth || 1024;
		const vh = window.innerHeight || 768;
		const placement = activeStep?.placement || 'bottom';
		const cardWidth = Math.min(352, vw - 32);
		const gap = 14;

		let top = targetRect.top + targetRect.height + gap;
		let left = targetRect.left + targetRect.width / 2 - cardWidth / 2;

		if (placement === 'top') {
			top = Math.max(16, targetRect.top - 220 - gap);
		} else if (placement === 'left') {
			top = targetRect.top;
			left = Math.max(16, targetRect.left - cardWidth - gap);
		} else if (placement === 'right') {
			top = targetRect.top;
			left = targetRect.left + targetRect.width + gap;
		}

		left = Math.max(16, Math.min(vw - cardWidth - 16, left));
		top = Math.max(16, Math.min(vh - 220, top));

		return `top: ${Math.round(top)}px; left: ${Math.round(left)}px;`;
	});

	function next() {
		if (currentStep < steps.length - 1) {
			currentStep += 1;
			onstepchange?.(currentStep);
		} else {
			complete();
		}
	}

	function prev() {
		if (currentStep > 0) {
			currentStep -= 1;
			onstepchange?.(currentStep);
		}
	}

	function complete() {
		open = false;
		currentStep = 0;
		oncomplete?.();
	}

	function skip() {
		open = false;
		currentStep = 0;
		onskip?.();
	}

	function handleKeydown(e: KeyboardEvent) {
		if (!open) return;
		if (closeOnEscape && e.key === 'Escape') {
			e.preventDefault();
			skip();
		} else if (e.key === 'ArrowRight') {
			e.preventDefault();
			next();
		} else if (e.key === 'ArrowLeft') {
			e.preventDefault();
			prev();
		}
	}
</script>

<svelte:window
	onkeydown={handleKeydown}
	onresize={() => (viewportTick += 1)}
	onscroll={() => (viewportTick += 1)}
/>

{#if open && activeStep}
	{#if !targetRect}
		<div
			data-slot="backdrop"
			class={slots.backdrop({ class: ui?.backdrop })}
			aria-hidden="true"
		></div>
	{:else}
		<div
			data-slot="spotlight"
			class={slots.spotlight({ class: ui?.spotlight })}
			style="top: {targetRect.top}px; left: {targetRect.left}px; width: {targetRect.width}px; height: {targetRect.height}px;"
			aria-hidden="true"
		></div>
	{/if}

	<div
		{@attach syncScrollTarget()}
		data-slot="popover"
		role="dialog"
		aria-modal="true"
		aria-labelledby="{uid}-title"
		aria-describedby="{uid}-desc"
		tabindex="-1"
		style={popoverStyle}
		class={cn(slots.popover({ class: ui?.popover }), className)}
	>
		<div data-slot="header" class={slots.header({ class: ui?.header })}>
			<div class="min-w-0 flex-1">
				{#if activeStep.badge}
					<span data-slot="badge" class={slots.badge({ class: ui?.badge })}>
						{activeStep.badge}
					</span>
				{/if}
				<h3 id="{uid}-title" data-slot="title" class={slots.title({ class: ui?.title })}>
					{activeStep.title}
				</h3>
			</div>

			{#if allowSkip}
				<button
					type="button"
					onclick={skip}
					aria-label={skipLabel}
					class="rounded-lg p-1 text-neutral-400 transition-colors hover:bg-neutral-100 hover:text-neutral-700 dark:hover:bg-neutral-800 dark:hover:text-neutral-200"
				>
					<Icon name="cross" size="xs" />
				</button>
			{/if}
		</div>

		<p
			id="{uid}-desc"
			data-slot="description"
			class={slots.description({ class: ui?.description })}
		>
			{activeStep.description}
		</p>

		<div data-slot="footer" class={slots.footer({ class: ui?.footer })}>
			{#if showProgress}
				<div data-slot="progress" class={slots.progress({ class: ui?.progress })}>
					<div class="flex items-center gap-1" aria-hidden="true">
						{#each steps as step, i (step.id ?? i)}
							<span
								class="h-1.5 rounded-full transition-all {i === currentStep
									? 'w-4 bg-primary-600 dark:bg-primary-400'
									: 'w-1.5 bg-neutral-300 dark:bg-neutral-700'}"
							></span>
						{/each}
					</div>
					<span>{currentStep + 1} / {steps.length}</span>
				</div>
			{/if}

			<div data-slot="actions" class={slots.actions({ class: ui?.actions })}>
				{#if !isFirstStep}
					<Button size="xs" variant="ghost" color="neutral" onclick={prev}>
						{prevLabel}
					</Button>
				{/if}
				<Button size="xs" variant="solid" color="primary" onclick={next}>
					{isLastStep ? finishLabel : nextLabel}
				</Button>
			</div>
		</div>
	</div>
{/if}
