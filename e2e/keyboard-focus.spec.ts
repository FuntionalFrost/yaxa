import { test, expect } from '@playwright/test';

test.describe('Real-Browser Keyboard & Focus-Trap Interactions', () => {
	test('Modal traps focus across Tab presses and closes on Escape', async ({ page }) => {
		await page.goto('/docs/comp-overlays', { waitUntil: 'networkidle' });

		await page.getByRole('button', { name: 'Open Modal Dialog' }).click();
		const dialog = page.getByRole('dialog');
		await expect(dialog).toBeVisible();
		await expect(dialog).toContainText('Deploying to Production');

		for (let i = 0; i < 4; i++) {
			await page.keyboard.press('Tab');
			const activeInsideDialog = await page.evaluate(() =>
				Boolean(document.activeElement?.closest('[role="dialog"]'))
			);
			expect(activeInsideDialog, `Focus escaped modal on Tab #${i + 1}`).toBe(true);
		}

		await page.keyboard.press('Escape');
		await expect(dialog).toBeHidden();
	});

	test('Slideover and Drawer open with accessible dialogs and close on Escape', async ({
		page
	}) => {
		await page.goto('/docs/comp-overlays', { waitUntil: 'networkidle' });

		await page.getByRole('button', { name: 'Open Slideover Sheet' }).click();
		const slideoverDialog = page.getByRole('dialog');
		await expect(slideoverDialog).toBeVisible();
		await expect(slideoverDialog).toContainText('Project Settings');
		await page.keyboard.press('Escape');
		await expect(slideoverDialog).toBeHidden();

		await page.getByRole('button', { name: 'Open Bottom Drawer' }).click();
		const drawerDialog = page.getByRole('dialog');
		await expect(drawerDialog).toBeVisible();
		await expect(drawerDialog).toContainText('Quick Actions & Shortcuts');
		await page.keyboard.press('Escape');
		await expect(drawerDialog).toBeHidden();
	});

	test('Docs search modal and layout controls work interactively', async ({ page }) => {
		await page.goto('/docs/intro', { waitUntil: 'networkidle' });

		// Toggle Sidebar / Topbar layout mode
		await page.getByRole('button', { name: 'Sidebar', exact: true }).click();
		await expect(page.locator('aside').first()).toBeVisible();

		await page.getByRole('button', { name: 'Topbar', exact: true }).click();

		// Open docs search modal and filter items
		await page.getByRole('button', { name: 'Search Ctrl K' }).click();

		const searchInput = page.locator('#doc-search-modal-input');
		await expect(searchInput).toBeVisible();
		await expect(searchInput).toBeFocused();
		await searchInput.fill('Modal');
		await expect(page.getByText('Modal & Drawer').first()).toBeVisible();

		await page.keyboard.press('Escape');
		await expect(searchInput).toBeHidden();
	});
});
