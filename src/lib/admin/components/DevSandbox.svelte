<script lang="ts">
	import Card from '../../components/layout/Card.svelte';
	import Button from '../../components/elements/Button.svelte';
	import Badge from '../../components/elements/Badge.svelte';
	import Icon from '../../components/elements/Icon.svelte';
	import Progress from '../../components/elements/Progress.svelte';
	import { useUpload } from '../../composables/useUpload.svelte';
	import {
		getRegisteredFlags,
		setFeatureFlagOverride,
		clearFeatureFlagOverrides
	} from '../../composables/useFeatureFlag.svelte';
	import { useYaxa } from '../../site/context';
	import type { DevSandboxEmailHandler, DevSandboxUploadHandler } from '../types';

	interface Props {
		apiPrefix?: string;
		onsendtestemail?: DevSandboxEmailHandler;
		onupload?: DevSandboxUploadHandler;
		class?: string;
	}

	let {
		apiPrefix = '/admin/api',
		onsendtestemail,
		onupload,
		class: className = ''
	}: Props = $props();

	// Auth & Context info
	const yaxa = useYaxa();
	const user = $derived(yaxa.user);

	// Email Sandbox State
	let emailTo = $state('developer@example.com');
	let emailTemplate = $state<'magic_link' | 'welcome'>('magic_link');
	let isSendingEmail = $state(false);
	let emailResponse = $state<string | null>(null);
	let emailSuccess = $state<boolean | null>(null);

	// Storage Upload Sandbox
	const uploader = useUpload();
	let selectedFile = $state<File | null>(null);
	let customIsUploading = $state(false);
	let customProgress = $state(0);
	let customUrl = $state<string | null>(null);
	let customError = $state<string | null>(null);

	const isUploading = $derived(onupload ? customIsUploading : uploader.isUploading);
	const uploadProgress = $derived(onupload ? customProgress : uploader.progress);
	const uploadUrl = $derived(onupload ? customUrl : uploader.url);
	const uploadError = $derived(onupload ? customError : uploader.error);

	// Feature Flags Sandbox
	let customFlagKey = $state('');
	const registeredFlags = $derived(getRegisteredFlags(user));

	function addCustomFlagOverride() {
		const trimmed = customFlagKey.trim();
		if (!trimmed) return;
		setFeatureFlagOverride(trimmed, true);
		customFlagKey = '';
	}

	async function handleSendTestEmail() {
		isSendingEmail = true;
		emailResponse = null;
		emailSuccess = null;

		try {
			let data: { success: boolean; message?: string; id?: string; error?: string };
			let ok = true;

			if (onsendtestemail) {
				data = await onsendtestemail({ to: emailTo, template: emailTemplate });
			} else {
				const res = await fetch(`${apiPrefix}/test-email`, {
					method: 'POST',
					headers: { 'Content-Type': 'application/json' },
					body: JSON.stringify({
						to: emailTo,
						template: emailTemplate
					})
				});
				ok = res.ok;
				data = await res.json();
			}

			if (ok && data.success) {
				emailSuccess = true;
				emailResponse = data.message || `Email sent successfully! (ID: ${data.id || 'ok'})`;
			} else {
				emailSuccess = false;
				emailResponse = data.error || 'Failed to dispatch email';
			}
		} catch (err: unknown) {
			emailSuccess = false;
			emailResponse = err instanceof Error ? err.message : 'Network error';
		} finally {
			isSendingEmail = false;
		}
	}

	async function handleUploadFile() {
		if (!selectedFile) return;
		if (onupload) {
			customIsUploading = true;
			customProgress = 0;
			customUrl = null;
			customError = null;
			try {
				const result = await onupload(selectedFile, (pct) => {
					customProgress = pct;
				});
				customProgress = 100;
				if (typeof result === 'string') {
					customUrl = result;
				} else if (result && typeof result === 'object' && 'url' in result) {
					customUrl = result.url;
				}
			} catch (err: unknown) {
				customError = err instanceof Error ? err.message : 'Upload failed';
			} finally {
				customIsUploading = false;
			}
			return;
		}
		await uploader.upload(selectedFile, `${apiPrefix}/test-upload`);
	}
</script>

<div class="grid grid-cols-1 gap-6 lg:grid-cols-2 {className}">
	<!-- 1. Email Sandbox (Resend) -->
	<Card class="space-y-5 border-neutral-200 p-6 shadow-xs dark:border-neutral-800">
		<div
			class="flex flex-wrap items-center justify-between gap-2 border-b border-neutral-200 pb-3 dark:border-neutral-800"
		>
			<div class="flex items-center gap-2.5">
				<div
					class="flex h-8 w-8 items-center justify-center rounded-lg bg-orange-100 text-orange-600 dark:bg-orange-950/60 dark:text-orange-400"
				>
					<Icon name="sparkles" class="h-4 w-4" />
				</div>
				<div>
					<h3 class="text-sm font-bold text-neutral-900 dark:text-neutral-100">
						Transactional Email Sandbox
					</h3>
					<p class="text-xs text-neutral-500">
						Test Resend transactional email delivery & templates
					</p>
				</div>
			</div>
			<Badge color="neutral" variant="subtle" size="xs">Resend.com</Badge>
		</div>

		<div class="space-y-4 text-xs">
			<div class="space-y-1">
				<label for="email-to" class="font-medium text-neutral-700 dark:text-neutral-300">
					Recipient Email
				</label>
				<input
					id="email-to"
					name="emailTo"
					type="email"
					bind:value={emailTo}
					placeholder="you@example.com"
					class="w-full rounded-md border border-neutral-300 bg-white px-3 py-1.5 text-xs text-neutral-900 placeholder-neutral-400 focus:border-primary-500 focus:ring-1 focus:ring-primary-500 focus:outline-none dark:border-neutral-700 dark:bg-neutral-900 dark:text-neutral-100"
				/>
			</div>

			<div class="space-y-1">
				<label for="email-template" class="font-medium text-neutral-700 dark:text-neutral-300">
					Template Type
				</label>
				<select
					id="email-template"
					name="emailTemplate"
					bind:value={emailTemplate}
					class="w-full rounded-md border border-neutral-300 bg-white px-3 py-1.5 text-xs text-neutral-900 focus:border-primary-500 focus:ring-1 focus:ring-primary-500 focus:outline-none dark:border-neutral-700 dark:bg-neutral-900 dark:text-neutral-100"
				>
					<option value="magic_link">Magic Link Sign-In Email</option>
					<option value="welcome">Welcome Onboarding Email</option>
				</select>
			</div>

			<Button
				variant="solid"
				color="primary"
				size="sm"
				loading={isSendingEmail}
				onclick={handleSendTestEmail}
				class="w-full gap-1.5 font-medium"
			>
				<Icon name="sparkles" class="h-3.5 w-3.5" />
				<span>Send Test Email</span>
			</Button>

			{#if emailResponse}
				<div
					class="rounded-lg border p-3 text-xs {emailSuccess
						? 'border-emerald-200 bg-emerald-50 text-emerald-800 dark:border-emerald-800 dark:bg-emerald-950/40 dark:text-emerald-300'
						: 'border-red-200 bg-red-50 text-red-800 dark:border-red-800 dark:bg-red-950/40 dark:text-red-300'}"
				>
					<p class="font-semibold">{emailSuccess ? '✓ Success' : '✗ Dispatch Failed'}</p>
					<p class="mt-0.5">{emailResponse}</p>
				</div>
			{/if}
		</div>
	</Card>

	<!-- 2. S3 / Cloudflare R2 Upload Sandbox -->
	<Card class="space-y-5 border-neutral-200 p-6 shadow-xs dark:border-neutral-800">
		<div
			class="flex flex-wrap items-center justify-between gap-2 border-b border-neutral-200 pb-3 dark:border-neutral-800"
		>
			<div class="flex items-center gap-2.5">
				<div
					class="flex h-8 w-8 items-center justify-center rounded-lg bg-sky-100 text-sky-600 dark:bg-sky-950/60 dark:text-sky-400"
				>
					<Icon name="computer" class="h-4 w-4" />
				</div>
				<div>
					<h3 class="text-sm font-bold text-neutral-900 dark:text-neutral-100">
						Cloud Storage Sandbox
					</h3>
					<p class="text-xs text-neutral-500">
						Test presigned file uploads to AWS S3 / Cloudflare R2
					</p>
				</div>
			</div>
			<Badge color="info" variant="subtle" size="xs">S3 / R2</Badge>
		</div>

		<div class="space-y-4 text-xs">
			<div class="space-y-1">
				<label for="storage-file" class="font-medium text-neutral-700 dark:text-neutral-300">
					Select File
				</label>
				<input
					id="storage-file"
					name="storageFile"
					type="file"
					onchange={(e) => {
						const files = e.currentTarget.files;
						if (files && files.length > 0) selectedFile = files[0];
					}}
					class="w-full text-xs text-neutral-500 file:mr-3 file:rounded-md file:border-0 file:bg-neutral-100 file:px-3 file:py-1.5 file:text-xs file:font-semibold file:text-neutral-700 hover:file:bg-neutral-200 dark:file:bg-neutral-800 dark:file:text-neutral-300"
				/>
			</div>

			{#if isUploading}
				<div class="space-y-1.5">
					<div
						class="flex justify-between text-xs font-medium text-neutral-600 dark:text-neutral-400"
					>
						<span>Uploading...</span>
						<span>{uploadProgress}%</span>
					</div>
					<Progress value={uploadProgress} size="sm" color="primary" />
				</div>
			{/if}

			<Button
				variant="outline"
				size="sm"
				disabled={!selectedFile || isUploading}
				loading={isUploading}
				onclick={handleUploadFile}
				class="w-full gap-1.5 font-medium"
			>
				<Icon name="sparkles" class="h-3.5 w-3.5" />
				<span>Upload to Storage</span>
			</Button>

			{#if uploadUrl}
				<div
					class="space-y-2 rounded-lg border border-neutral-200 bg-neutral-50 p-3 dark:border-neutral-800 dark:bg-neutral-900"
				>
					<span class="font-semibold text-emerald-600 dark:text-emerald-400">
						✓ Upload Successful
					</span>
					<div class="flex items-center justify-between gap-2 overflow-hidden text-xs">
						<span class="truncate font-mono text-neutral-600 dark:text-neutral-400">
							{uploadUrl}
						</span>
						<a
							href={uploadUrl}
							target="_blank"
							rel="noopener noreferrer"
							class="shrink-0 text-primary-600 hover:underline dark:text-primary-400"
						>
							View
						</a>
					</div>
				</div>
			{:else if uploadError}
				<div
					class="rounded-lg border border-red-200 bg-red-50 p-3 text-xs text-red-700 dark:border-red-900 dark:bg-red-950/40 dark:text-red-300"
				>
					<strong>Error:</strong>
					{uploadError}
				</div>
			{/if}
		</div>
	</Card>

	<!-- 3. Auth & RBAC State Inspection -->
	<Card class="space-y-4 border-neutral-200 p-6 shadow-xs lg:col-span-2 dark:border-neutral-800">
		<div
			class="flex flex-wrap items-center justify-between gap-2 border-b border-neutral-200 pb-3 dark:border-neutral-800"
		>
			<div class="flex items-center gap-2.5">
				<div
					class="flex h-8 w-8 items-center justify-center rounded-lg bg-emerald-100 text-emerald-600 dark:bg-emerald-950/60 dark:text-emerald-400"
				>
					<Icon name="lock" class="h-4 w-4" />
				</div>
				<div>
					<h3 class="text-sm font-bold text-neutral-900 dark:text-neutral-100">
						Active Authentication & Permissions
					</h3>
					<p class="text-xs text-neutral-500">Current session context parsed by `yaxa-svelte`</p>
				</div>
			</div>
			<Badge color={user ? 'success' : 'neutral'} variant="subtle" size="xs">
				{user ? 'Authenticated' : 'Anonymous'}
			</Badge>
		</div>

		<div class="grid grid-cols-1 gap-4 text-xs sm:grid-cols-3">
			<div class="space-y-1">
				<span class="font-medium text-neutral-500">User Email</span>
				<p class="truncate font-mono font-semibold text-neutral-900 dark:text-neutral-100">
					{user?.email || 'N/A'}
				</p>
			</div>
			<div class="space-y-1">
				<span class="font-medium text-neutral-500">Role</span>
				<p class="font-mono font-semibold text-neutral-900 dark:text-neutral-100">
					{user?.role || 'user'}
				</p>
			</div>
			<div class="space-y-1">
				<span class="font-medium text-neutral-500">Plan Tier</span>
				<p class="font-mono font-semibold text-neutral-900 dark:text-neutral-100">
					{user?.plan || user?.tier || 'free'}
				</p>
			</div>
		</div>
	</Card>

	<!-- 4. Feature Flags & Rollout Overrides -->
	<Card class="space-y-4 border-neutral-200 p-6 shadow-xs lg:col-span-2 dark:border-neutral-800">
		<div
			class="flex flex-wrap items-center justify-between gap-2 border-b border-neutral-200 pb-3 dark:border-neutral-800"
		>
			<div class="flex items-center gap-2.5">
				<div
					class="flex h-8 w-8 items-center justify-center rounded-lg bg-violet-100 text-violet-600 dark:bg-violet-950/60 dark:text-violet-400"
				>
					<Icon name="bolt" class="h-4 w-4" />
				</div>
				<div>
					<h3 class="text-sm font-bold text-neutral-900 dark:text-neutral-100">
						Feature Flag Overrides (`defineFlags` / `useFeatureFlag`)
					</h3>
					<p class="text-xs text-neutral-500">
						Toggle local browser overrides for feature flags and percentage rollouts
					</p>
				</div>
			</div>
			<div class="flex items-center gap-2">
				<Button
					variant="ghost"
					size="xs"
					color="neutral"
					onclick={() => clearFeatureFlagOverrides()}
				>
					Reset All Overrides
				</Button>
			</div>
		</div>

		{#if registeredFlags.length > 0}
			<div class="divide-y divide-neutral-200/80 text-xs dark:divide-neutral-800/80">
				{#each registeredFlags as item (item.key)}
					<div class="flex items-center justify-between gap-4 py-2.5">
						<div class="min-w-0">
							<div class="flex items-center gap-2">
								<span class="font-mono font-semibold text-neutral-900 dark:text-neutral-100">
									{item.key}
								</span>
								{#if item.override !== null}
									<Badge size="xs" color="warning" variant="subtle">Overridden</Badge>
								{/if}
								{#if typeof item.config.rolloutPercentage === 'number'}
									<Badge size="xs" color="info" variant="subtle">
										{item.config.rolloutPercentage}% Rollout
									</Badge>
								{/if}
							</div>
							{#if item.config.description}
								<p class="mt-0.5 text-neutral-500">{item.config.description}</p>
							{/if}
						</div>
						<div class="flex shrink-0 items-center gap-2">
							<Button
								size="xs"
								variant={item.effective ? 'solid' : 'outline'}
								color={item.effective ? 'primary' : 'neutral'}
								onclick={() => setFeatureFlagOverride(item.key, !item.effective)}
							>
								{item.effective ? 'Enabled' : 'Disabled'}
							</Button>
						</div>
					</div>
				{/each}
			</div>
		{:else}
			<p class="text-xs text-neutral-500">
				No flags registered yet. Define flags with <code class="font-mono">defineFlags()</code> or add
				a flag key below.
			</p>
		{/if}

		<div class="flex items-center gap-2 pt-1">
			<input
				type="text"
				bind:value={customFlagKey}
				placeholder="Enter flag key (e.g. beta-kanban)..."
				aria-label="Custom feature flag key"
				class="w-full max-w-xs rounded-md border border-neutral-300 bg-white px-3 py-1.5 font-mono text-xs text-neutral-900 placeholder-neutral-400 focus:border-primary-500 focus:ring-1 focus:ring-primary-500 focus:outline-none dark:border-neutral-700 dark:bg-neutral-900 dark:text-neutral-100"
			/>
			<Button size="xs" variant="outline" onclick={addCustomFlagOverride}>Enable Flag</Button>
		</div>
	</Card>
</div>
