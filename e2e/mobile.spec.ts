import { expect, test } from '@playwright/test';

test.use({ viewport: { width: 360, height: 640 } });

test('Waybar workspace capsule is hidden on mobile; the Dock nav is visible', async ({ page }) => {
	await page.goto('/');

	const waybarNav = page.locator('nav[aria-label="Workspaces"]').first();
	await expect(waybarNav).toBeHidden();

	const dockNav = page.locator('nav[aria-label="Workspaces"]').last();
	await expect(dockNav).toBeVisible();
});

test('mobile links disclosure opens, moves focus to the first item, and closes on Escape', async ({
	page
}) => {
	await page.goto('/');

	await page.getByRole('button', { name: 'Links menu' }).click();

	const menu = page.locator('#dock-links-menu');
	await expect(menu).toBeVisible();

	// Focus moves into the disclosure (the first link is GitHub).
	await expect
		.poll(() => page.evaluate(() => document.activeElement?.textContent ?? ''))
		.toContain('GitHub');

	await page.keyboard.press('Escape');
	await expect(menu).toBeHidden();
});
