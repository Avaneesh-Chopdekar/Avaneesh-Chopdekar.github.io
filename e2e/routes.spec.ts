import { expect, test } from '@playwright/test';

test('client-side navigation moves focus to the main landmark', async ({ page }) => {
	await page.goto('/');

	await page.getByRole('link', { name: 'Projects', exact: true }).first().click();

	await expect(page).toHaveURL(/\/projects$/);
	await expect
		.poll(() => page.evaluate(() => document.activeElement?.id ?? ''))
		.toBe('main-content');
});

test('unknown URL returns the static 404 page', async ({ page }) => {
	const response = await page.goto('/does-not-exist');
	expect(response?.status()).toBe(404);
	await expect(page.getByText('Page not found')).toBeVisible();
});
