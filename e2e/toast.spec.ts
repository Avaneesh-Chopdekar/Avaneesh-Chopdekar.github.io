import { expect, test } from '@playwright/test';

test('resume click shows a toast that can be dismissed', async ({ page }) => {
	await page.goto('/');

	await page.getByRole('link', { name: 'Resume PDF' }).click();

	const toast = page.getByText('Resume download started');
	await expect(toast).toBeVisible();

	const region = page.locator('ol[aria-label="Notifications"]');
	await expect(region).toContainText('Resume download started');

	await page.getByRole('button', { name: 'Dismiss notification' }).click();
	await expect(toast).toBeHidden();
});
