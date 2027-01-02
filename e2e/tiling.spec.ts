import { expect, test } from './fixtures';

test('intro links look like buttons and the email link reads Email', async ({ page }) => {
	await page.goto('/');
	const intro = page.getByRole('region', { name: 'intro' });
	const email = intro.getByRole('link', { name: 'Email' });

	await expect(email).toHaveAttribute('href', /^mailto:/);
	await expect(email).not.toContainText('@');
	await expect(email).toHaveClass(/rounded-full/);
	await expect(intro.getByRole('link', { name: 'GitHub (opens in new tab)' })).toHaveClass(
		/rounded-full/
	);
});

test('mobile terminal shows the compact AVANEESH ASCII', async ({ page }) => {
	await page.setViewportSize({ width: 360, height: 800 });
	await page.goto('/');

	const screen = page.getByRole('region', { name: 'terminal' }).locator('.xterm-rows');
	await expect(screen).toContainText('▄▀▄');
	await expect(screen).toContainText('Catppuccin Mocha');
});

test('about page windows swap by dragging', async ({ page }) => {
	await page.emulateMedia({ reducedMotion: 'reduce' });
	await page.setViewportSize({ width: 1440, height: 900 });
	await page.goto('/about');

	const about = page.getByRole('region', { name: 'about' });
	const resume = page.getByRole('region', { name: 'resume' });
	const beforeAbout = await about.boundingBox();
	const beforeResume = await resume.boundingBox();
	expect(beforeAbout && beforeResume).toBeTruthy();

	const bar = await resume.locator('[data-drag-handle]').boundingBox();
	expect(bar).toBeTruthy();
	await page.mouse.move(bar!.x + bar!.width / 2, bar!.y + bar!.height / 2);
	await page.mouse.down();
	await page.mouse.move(bar!.x + bar!.width / 2, bar!.y + bar!.height / 2 - 200, { steps: 8 });
	await page.mouse.up();

	const afterAbout = await about.boundingBox();
	const afterResume = await resume.boundingBox();
	expect(afterResume!.x).toBeCloseTo(beforeResume!.x, 0);
	expect(afterResume!.y).toBeLessThan(afterAbout!.y);
});

test('about page windows swap with Super/Meta + arrows', async ({ page }) => {
	await page.emulateMedia({ reducedMotion: 'reduce' });
	await page.setViewportSize({ width: 1440, height: 900 });
	await page.goto('/about');

	const about = page.getByRole('region', { name: 'about' });
	const contact = page.getByRole('region', { name: 'contact' });
	const beforeAbout = await about.boundingBox();
	const beforeContact = await contact.boundingBox();
	expect(beforeAbout && beforeContact).toBeTruthy();

	await contact.getByRole('link', { name: 'Email' }).focus();
	await page.keyboard.press('Meta+ArrowLeft');

	const afterAbout = await about.boundingBox();
	expect(afterAbout!.x).toBeCloseTo(beforeContact!.x, 0);
});

test('projects and case-studies pages have draggable window tiles', async ({ page }) => {
	for (const path of ['/projects', '/case-studies']) {
		await page.goto(path);
		expect(await page.locator('[data-tile-id]').count()).toBeGreaterThan(0);
		expect(await page.locator('[data-drag-handle]').count()).toBeGreaterThan(0);
	}
});
