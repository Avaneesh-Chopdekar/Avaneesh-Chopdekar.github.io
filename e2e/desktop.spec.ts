import { expect, test } from '@playwright/test';

test.use({ viewport: { width: 1440, height: 900 } });

test('Waybar workspace capsule is visible on desktop', async ({ page }) => {
	await page.goto('/');

	const waybarNav = page.locator('nav[aria-label="Workspaces"]').first();
	await expect(waybarNav).toBeVisible();
});
