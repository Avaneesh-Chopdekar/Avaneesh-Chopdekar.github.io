import { expect, test } from '@playwright/test';

test('home page has one h1, no fake menu roles, and new-tab announcements', async ({ page }) => {
	await page.goto('/');

	// Exactly one h1, and it is the first heading in the document.
	await expect(page.locator('h1')).toHaveCount(1);
	const firstHeading = await page.evaluate(
		() => document.querySelector('h1, h2, h3, h4, h5, h6')?.tagName
	);
	expect(firstHeading).toBe('H1');

	// The mobile links disclosure must not use the menu role pattern.
	expect(await page.locator('[role="menu"], [role="menuitem"]').count()).toBe(0);

	// Every target="_blank" link announces that it opens in a new tab.
	const externalLinks = page.locator('a[target="_blank"]');
	const count = await externalLinks.count();
	expect(count).toBeGreaterThan(0);
	for (let i = 0; i < count; i++) {
		await expect(externalLinks.nth(i)).toHaveAccessibleName(/opens in new tab/);
	}
});
