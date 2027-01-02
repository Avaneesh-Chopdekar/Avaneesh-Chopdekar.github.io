import { expect, test as base } from '@playwright/test';

/** All e2e specs skip the one-time lockscreen overlay so clicks aren't delayed by it. */
export const test = base.extend({
	page: async ({ page }, use) => {
		await page.addInitScript(() => {
			try {
				sessionStorage.setItem('portfolio-lockscreen-seen', '1');
			} catch {
				// sessionStorage unavailable; the overlay will auto-dismiss.
			}
		});
		await use(page);
	}
});

export { expect };
