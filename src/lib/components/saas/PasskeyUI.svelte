<script module lang="ts">
	import { tv, type VariantProps } from '#lib/utils/cn.js';

	export const passkeyUiVariants = tv({
		base: 'w-full'
	});

	export interface PasskeyUiSlots {
		root?: string;
		header?: string;
		title?: string;
		description?: string;
		addButton?: string;
		error?: string;
		list?: string;
		item?: string;
		deleteButton?: string;
		empty?: string;
		modal?: string;
		form?: string;
	}

	export type PasskeyUiProps = VariantProps<typeof passkeyUiVariants> & {
		mode?: 'trigger' | 'card' | 'manage';
		title?: string;
		description?: string;
		ui?: PasskeyUiSlots;
		class?: string;
		onsuccess?: () => void;
		onerror?: (err: string) => void;
	};
</script>

<script lang="ts">
	import Button from '../elements/Button.svelte';
	import Card from '../layout/Card.svelte';
	import Icon from '../elements/Icon.svelte';
	import Badge from '../elements/Badge.svelte';
	import Alert from '../overlays/Alert.svelte';
	import Modal from '../overlays/Modal.svelte';
	import Input from '../forms/Input.svelte';
	import FormField from '../forms/FormField.svelte';
	import { useAuth, type PasskeyInfo } from '../../composables/useAuth.svelte';
	import { cn } from '#lib/utils/cn.js';
	import { useComponentUi, mergeUi } from '#lib/theme/ui-config.js';

	let {
		mode = 'trigger',
		title = 'Passkeys & Biometrics',
		description = 'Sign in securely using FaceID, TouchID, Windows Hello, or a security key.',
		ui: localUi,
		class: className = '',
		onsuccess,
		onerror
	}: PasskeyUiProps = $props();

	const getGlobalUi = useComponentUi('passkeyUI');
	let ui = $derived(mergeUi(getGlobalUi() as PasskeyUiSlots | undefined, localUi));

	const auth = useAuth();

	let passkeys = $state<PasskeyInfo[]>([]);
	let isLoadingKeys = $state(false);
	let isAddingPasskey = $state(false);
	let newPasskeyName = $state('');
	let showAddModal = $state(false);
	let localError = $state<string | null>(null);

	async function loadPasskeys() {
		if (mode === 'trigger') return;
		isLoadingKeys = true;
		try {
			passkeys = await auth.listPasskeys();
		} finally {
			isLoadingKeys = false;
		}
	}

	$effect(() => {
		if (mode !== 'trigger') {
			loadPasskeys();
		}
	});

	async function handlePasskeySignIn() {
		localError = null;
		const ok = await auth.signInWithPasskey();
		if (ok) {
			onsuccess?.();
		} else {
			localError = auth.error || 'Biometric authentication failed';
			onerror?.(localError);
		}
	}

	async function handleAddPasskey(e: SubmitEvent) {
		e.preventDefault();
		localError = null;
		isAddingPasskey = true;
		try {
			const ok = await auth.addPasskey(newPasskeyName || 'Biometric Key');
			if (ok) {
				showAddModal = false;
				newPasskeyName = '';
				await loadPasskeys();
				onsuccess?.();
			} else {
				localError = auth.error || 'Failed to register passkey';
				onerror?.(localError);
			}
		} finally {
			isAddingPasskey = false;
		}
	}

	async function handleDelete(id: string) {
		localError = null;
		const ok = await auth.deletePasskey(id);
		if (ok) {
			await loadPasskeys();
		} else {
			localError = auth.error || 'Could not delete passkey';
			onerror?.(localError);
		}
	}
</script>

{#if mode === 'trigger'}
	<Button
		variant="outline"
		data-slot="root"
		class={cn(
			passkeyUiVariants(),
			'justify-center gap-2.5 border-neutral-300 font-medium hover:bg-neutral-50 dark:border-neutral-700 dark:hover:bg-neutral-800',
			className,
			ui?.root
		)}
		loading={auth.isLoading}
		onclick={handlePasskeySignIn}
	>
		<Icon name="fingerprint" size="sm" class="text-primary-600 dark:text-primary-400" />
		<span>Sign in with Passkey / FaceID</span>
	</Button>
{:else}
	<Card
		ui={{ root: ui?.root }}
		class={cn(
			passkeyUiVariants(),
			'space-y-5 border-neutral-200 p-6 dark:border-neutral-800',
			className
		)}
	>
		<div
			data-slot="header"
			class={cn('flex flex-wrap items-start justify-between gap-4', ui?.header)}
		>
			<div class="space-y-1">
				<div class="flex items-center gap-2">
					<Icon name="fingerprint" size="md" class="text-primary-600 dark:text-primary-400" />
					<h3
						data-slot="title"
						class={cn('text-base font-semibold text-neutral-900 dark:text-neutral-100', ui?.title)}
					>
						{title}
					</h3>
				</div>
				<p
					data-slot="description"
					class={cn('max-w-md text-xs text-neutral-500 dark:text-neutral-400', ui?.description)}
				>
					{description}
				</p>
			</div>

			<Button
				variant="solid"
				color="primary"
				size="sm"
				data-slot="addButton"
				class={cn('gap-1.5', ui?.addButton)}
				onclick={() => {
					localError = null;
					showAddModal = true;
				}}
			>
				<Icon name="plus" size="xs" />
				Register Passkey
			</Button>
		</div>

		{#if localError || auth.error}
			<div data-slot="error" class={ui?.error}>
				<Alert color="error" title="Passkey Error" description={localError || auth.error || ''} />
			</div>
		{/if}

		<!-- Passkeys List -->
		<div
			data-slot="list"
			class={cn(
				'divide-y divide-neutral-200 rounded-xl border border-neutral-200/80 bg-neutral-50/50 dark:divide-neutral-800 dark:border-neutral-800 dark:bg-neutral-950/40',
				ui?.list
			)}
		>
			{#if isLoadingKeys}
				<div class="p-6 text-center text-xs text-neutral-500 dark:text-neutral-400">
					Loading registered devices...
				</div>
			{:else if passkeys.length === 0}
				<div
					data-slot="empty"
					class={cn('flex flex-col items-center justify-center p-8 text-center', ui?.empty)}
				>
					<Icon name="key" size="lg" class="mb-2 text-neutral-400 opacity-50" />
					<p class="text-xs font-semibold text-neutral-800 dark:text-neutral-200">
						No passkeys configured
					</p>
					<p class="mt-0.5 text-[11px] text-neutral-500 dark:text-neutral-400">
						Add FaceID, TouchID, or a hardware key for instantaneous passwordless access.
					</p>
				</div>
			{:else}
				{#each passkeys as key (key.id)}
					<div
						data-slot="item"
						class={cn('flex items-center justify-between gap-2 p-3.5 px-4', ui?.item)}
					>
						<div class="flex min-w-0 items-center gap-3">
							<div
								class="flex h-9 w-9 items-center justify-center rounded-lg bg-primary-100/60 text-primary-700 dark:bg-primary-950/60 dark:text-primary-300"
							>
								<Icon name="fingerprint" size="sm" />
							</div>
							<div>
								<div class="flex items-center gap-2">
									<span class="text-xs font-semibold text-neutral-900 dark:text-neutral-100">
										{key.name || 'Biometric Credential'}
									</span>
									{#if key.deviceType}
										<Badge size="xs" variant="subtle" color="neutral">
											{key.deviceType}
										</Badge>
									{/if}
								</div>
								<div class="text-[11px] text-neutral-500 dark:text-neutral-400">
									Added {new Date(key.createdAt).toLocaleDateString()}
								</div>
							</div>
						</div>

						<Button
							variant="ghost"
							size="xs"
							color="neutral"
							data-slot="deleteButton"
							class={cn(
								'text-neutral-400 hover:text-rose-600 dark:hover:text-rose-400',
								ui?.deleteButton
							)}
							onclick={() => handleDelete(key.id)}
							aria-label="Delete passkey"
						>
							<Icon name="trash" size="xs" />
						</Button>
					</div>
				{/each}
			{/if}
		</div>
	</Card>

	<!-- Add Passkey Modal -->
	<Modal bind:open={showAddModal} title="Register New Passkey" ui={{ content: ui?.modal }}>
		<form data-slot="form" onsubmit={handleAddPasskey} class={cn('space-y-4 py-2', ui?.form)}>
			<p class="text-xs leading-relaxed text-neutral-600 dark:text-neutral-400">
				Your browser will prompt you to verify your biometric identity (FaceID, TouchID, or Windows
				Hello) or insert your hardware security key.
			</p>

			<FormField label="Passkey Nickname" hint="e.g. MacBook Pro TouchID">
				<Input
					type="text"
					placeholder="My MacBook Fingerprint"
					bind:value={newPasskeyName}
					required
				/>
			</FormField>

			<div class="flex justify-end gap-2 pt-2">
				<Button type="button" variant="ghost" size="sm" onclick={() => (showAddModal = false)}>
					Cancel
				</Button>
				<Button type="submit" variant="solid" color="primary" size="sm" loading={isAddingPasskey}>
					Continue with Biometrics
				</Button>
			</div>
		</form>
	</Modal>
{/if}
