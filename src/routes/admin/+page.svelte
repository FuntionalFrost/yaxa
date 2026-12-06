<script lang="ts">
	import AdminDashboard from '#lib/admin/components/AdminDashboard.svelte';
	import Badge from '#lib/components/elements/Badge.svelte';
	import Seo from '#lib/components/seo/Seo.svelte';
	import { useToast } from '#lib/composables/useToast.svelte.js';
	import type { AdminTableData } from '#lib/admin/types.js';
	import {
		DEMO_TABLES,
		demoSendTestEmail,
		demoUploadFile,
		type DemoTableConfig
	} from './demo-data';

	const toast = useToast();

	const pageSize = 10;
	let tablesState = $state<DemoTableConfig[]>(
		DEMO_TABLES.map((t) => ({
			...t,
			rows: t.rows.map((r) => ({ ...r }))
		}))
	);
	let currentTable = $state(DEMO_TABLES[0].name);
	let search = $state('');
	let page = $state(1);

	const activeTable = $derived(tablesState.find((t) => t.name === currentTable) ?? tablesState[0]);

	const filteredRows = $derived.by(() => {
		const term = search.trim().toLowerCase();
		if (!term) return activeTable.rows;
		return activeTable.rows.filter((row) =>
			Object.values(row).some(
				(val) => val !== null && val !== undefined && String(val).toLowerCase().includes(term)
			)
		);
	});

	const pagedRows = $derived.by(() => {
		const start = (page - 1) * pageSize;
		return filteredRows.slice(start, start + pageSize);
	});

	const adminData = $derived<AdminTableData>({
		tables: tablesState.map((t) => t.name),
		currentTable: activeTable.name,
		records: pagedRows,
		columns: activeTable.columns,
		primaryKey: activeTable.primaryKey,
		total: filteredRows.length,
		page,
		pageSize,
		search
	});

	function handleTableChange(tableName: string) {
		currentTable = tableName;
		search = '';
		page = 1;
	}

	function handleSearch(query: string) {
		search = query;
		page = 1;
	}

	function handleCreate(data: Record<string, any>) {
		const pk = activeTable.primaryKey;
		const generatedId =
			typeof crypto !== 'undefined' && crypto.randomUUID
				? `${activeTable.name.slice(0, 3)}_${crypto.randomUUID().slice(0, 8)}`
				: `${activeTable.name.slice(0, 3)}_${Date.now()}`;

		const newRow: Record<string, unknown> = {};
		for (const col of activeTable.columns) {
			if (data[col.name] !== undefined && data[col.name] !== '') {
				newRow[col.name] = data[col.name];
			} else if (col.name === pk) {
				newRow[col.name] = generatedId;
			} else if (col.dataType === 'date') {
				newRow[col.name] = new Date().toISOString();
			} else if (col.dataType === 'boolean') {
				newRow[col.name] = false;
			}
		}

		tablesState = tablesState.map((t) =>
			t.name === activeTable.name ? { ...t, rows: [newRow, ...t.rows] } : t
		);
		page = 1;
		toast.success('Demo record created', `Inserted into ${activeTable.name} (in-memory only)`);
	}

	function handleUpdate(pkValue: string | number, updated: Record<string, any>) {
		const pk = activeTable.primaryKey;
		tablesState = tablesState.map((t) =>
			t.name === activeTable.name
				? {
						...t,
						rows: t.rows.map((r) => (r[pk] === pkValue ? { ...r, ...updated, [pk]: pkValue } : r))
					}
				: t
		);
		toast.success('Demo record updated', `Updated ${pkValue} in ${activeTable.name}`);
	}

	function handleDelete(pkValue: string | number) {
		const pk = activeTable.primaryKey;
		tablesState = tablesState.map((t) =>
			t.name === activeTable.name ? { ...t, rows: t.rows.filter((r) => r[pk] !== pkValue) } : t
		);
		toast.info('Demo record deleted', `Removed ${pkValue} from ${activeTable.name}`);
	}
</script>

<Seo
	title="Drizzle Admin Showcase"
	description="Interactive in-memory showcase of yaxa-svelte/admin: schema introspection, CRUD table inspector, RecordDrawer, and DevSandbox."
	ogImage={{
		title: 'Drizzle Admin Showcase',
		description: 'Interactive Table Browser, RecordDrawer CRUD & DevSandbox',
		badge: 'yaxa-svelte/admin'
	}}
/>

<div
	class="border-b border-amber-500/20 bg-amber-50/70 px-4 py-2 text-xs text-amber-900 dark:bg-amber-950/30 dark:text-amber-200"
>
	<div class="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-2">
		<div class="flex flex-wrap items-center gap-2">
			<Badge size="xs" color="warning" variant="subtle">Interactive Browser Demo</Badge>
			<span>
				Sample SaaS records run strictly in browser memory with no live database connected.
			</span>
		</div>
		<a
			href="/docs/admin-suite"
			class="font-semibold text-amber-800 underline-offset-4 hover:underline dark:text-amber-300"
		>
			Read Admin Suite Docs →
		</a>
	</div>
</div>

<AdminDashboard
	data={adminData}
	ontablechange={handleTableChange}
	onsearch={handleSearch}
	onpagechange={(nextPage) => (page = nextPage)}
	onsendtestemail={demoSendTestEmail}
	onupload={demoUploadFile}
	oncreate={handleCreate}
	onupdate={handleUpdate}
	ondelete={handleDelete}
/>
