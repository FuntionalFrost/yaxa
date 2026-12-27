// Client-only UI barrel for yaxa-svelte/admin (resolved via "browser" export condition)
// Keep strictly free of server handlers, Drizzle ORM, Resend, or AWS SDK imports.

export { default as AdminDashboard } from './components/AdminDashboard.svelte';
export { default as RecordDrawer } from './components/RecordDrawer.svelte';
export { default as DevSandbox } from './components/DevSandbox.svelte';
export { default as ImpersonationBanner } from './components/ImpersonationBanner.svelte';

export type {
	AdminColumnInfo,
	AdminTableInfo,
	AdminTableData,
	DrizzleAdminConfig,
	YaxaAdminHookOptions,
	DevSandboxEmailPayload,
	DevSandboxEmailResult,
	DevSandboxEmailHandler,
	DevSandboxUploadHandler
} from './types.js';
