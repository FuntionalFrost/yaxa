import { test, expect } from '@playwright/test';

test.describe('Real-Browser Interactive Widget Flows', () => {
	test('DataTable search filtering, sorting, and row selection ActionBar work', async ({
		page
	}) => {
		await page.goto('/docs/comp-overlays', { waitUntil: 'networkidle' });

		const filterInput = page.getByPlaceholder('Filter components...');
		await expect(filterInput).toBeVisible();
		await filterInput.fill('Dropzone');
		await expect(page.getByText('Dropzone.svelte').first()).toBeVisible();

		await filterInput.fill('');
		const sortHeader = page.getByRole('button', { name: /Lines of Code/i }).first();
		await sortHeader.click();

		const selectBtn = page.getByRole('button', { name: /Select Sample Rows/i });
		await selectBtn.click();
		await expect(page.getByRole('button', { name: 'Export CSV' })).toBeVisible();
	});

	test('Tabs switch active state on pointer and keyboard activation', async ({ page }) => {
		await page.goto('/docs/comp-overlays', { waitUntil: 'networkidle' });

		const tablist = page.getByRole('tablist').first();
		const analyticsTab = tablist.getByRole('tab', { name: /Analytics/i });
		const settingsTab = tablist.getByRole('tab', { name: /Settings/i });

		await analyticsTab.click();
		await expect(analyticsTab).toHaveAttribute('aria-selected', 'true');

		await settingsTab.focus();
		await page.keyboard.press('Enter');
		await expect(settingsTab).toHaveAttribute('aria-selected', 'true');
	});

	test('Combobox filtering and DatePicker preset selection update trigger values', async ({
		page
	}) => {
		await page.goto('/docs/comp-forms', { waitUntil: 'networkidle' });

		// Combobox flow
		const comboTrigger = page.locator('#yaxa-field-framework');
		await expect(comboTrigger).toContainText(/Svelte 5/i);
		await comboTrigger.click();
		const comboSearch = page.getByPlaceholder('Filter framework list...');
		await expect(comboSearch).toBeVisible();
		await comboSearch.fill('Tailwind');
		await page
			.getByRole('option', { name: /Tailwind CSS v4/i })
			.first()
			.click();
		await expect(comboTrigger).toContainText(/Tailwind CSS v4/i);

		// DatePicker preset flow
		const dateSection = page.getByText('Single Date Picker (with Calendar Popover)').locator('..');
		const dateTrigger = dateSection.locator('button').first();
		await expect(dateTrigger).toContainText('Oct 24, 2026');
		await dateTrigger.click();
		const todayPreset = page.getByRole('button', { name: 'Today', exact: true }).first();
		await expect(todayPreset).toBeVisible();
		await todayPreset.click();
		await expect(dateTrigger).not.toContainText('Oct 24, 2026');
	});

	test('KanbanBoard quick-move button relocates card across columns', async ({ page }) => {
		await page.goto('/docs/blocks', { waitUntil: 'networkidle' });

		const board = page.getByRole('region', { name: 'Kanban Board' });
		await expect(board).toBeVisible();

		const moveBtn = board.locator('button[aria-label^="Move "]').first();
		const moveLabel = await moveBtn.getAttribute('aria-label');
		expect(moveLabel).toBeTruthy();

		const destMatch = moveLabel!.match(/Move (.+) to (.+)$/);
		expect(destMatch).toBeTruthy();
		const cardTitle = destMatch![1];
		const targetColumnName = destMatch![2];

		await moveBtn.click({ force: true });

		const targetColumn = board.getByRole('group', { name: targetColumnName });
		await expect(targetColumn).toContainText(cardTitle);
	});

	test('ThemeStudio updates live accent and radius tokens at runtime', async ({ page }) => {
		await page.goto('/theme', { waitUntil: 'networkidle' });

		const initialPrimary = await page.evaluate(() =>
			getComputedStyle(document.documentElement).getPropertyValue('--yaxa-primary-500').trim()
		);

		await page
			.getByRole('button', { name: /Emerald/i })
			.first()
			.click();
		const nextPrimary = await page.evaluate(() =>
			getComputedStyle(document.documentElement).getPropertyValue('--yaxa-primary-500').trim()
		);
		expect(nextPrimary).toBeTruthy();
		expect(nextPrimary).not.toBe(initialPrimary);

		await page.getByRole('button', { name: 'Pill', exact: true }).first().click();
		const radius = await page.evaluate(() =>
			document.documentElement.style.getPropertyValue('--yaxa-radius').trim()
		);
		expect(radius).toBe('1.25rem');
	});
});
