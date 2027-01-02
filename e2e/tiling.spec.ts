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

test('mobile terminal shows the Arch ASCII fastfetch', async ({ page }) => {
	await page.setViewportSize({ width: 360, height: 800 });
	await page.goto('/');

	const screen = page.getByRole('region', { name: 'terminal' }).locator('.xterm-rows');
	await expect(screen).toContainText('__');
	await expect(screen).toContainText('guest@portfolio');
	await expect(screen).toContainText('Catppuccin Mocha');
});

test('mobile body scrolls instead of clipping stacked windows', async ({ page }) => {
	await page.setViewportSize({ width: 360, height: 640 });
	await page.goto('/');

	const state = await page.evaluate(() => ({
		overflowY: getComputedStyle(document.body).overflowY,
		scrollHeight: document.body.scrollHeight,
		innerHeight: window.innerHeight
	}));
	expect(state.overflowY).not.toBe('hidden');
	expect(state.scrollHeight).toBeGreaterThan(state.innerHeight);

	await page.evaluate(() => window.scrollTo(0, document.body.scrollHeight));
	await expect.poll(() => page.evaluate(() => window.scrollY)).toBeGreaterThan(0);
});

test('a single window fills the whole desktop workspace', async ({ page }) => {
	await page.emulateMedia({ reducedMotion: 'reduce' });
	await page.setViewportSize({ width: 1440, height: 900 });
	await page.goto('/projects');
	await expect(page.locator('.tiling-grid')).toHaveAttribute('data-tiles', '1');

	const tile = await page.locator('[data-tile-id]').first().boundingBox();
	const main = await page.locator('#main-content').boundingBox();
	expect(tile && main).toBeTruthy();
	expect(tile!.width).toBeGreaterThan(main!.width - 40);
	expect(tile!.height).toBeGreaterThan(main!.height - 130);
});

test('three windows fill the about workspace without blank slots', async ({ page }) => {
	await page.emulateMedia({ reducedMotion: 'reduce' });
	await page.setViewportSize({ width: 1440, height: 900 });
	await page.goto('/about');
	await expect(page.locator('.tiling-grid')).toHaveAttribute('data-tiles', '3');

	const about = await page.getByRole('region', { name: 'about' }).boundingBox();
	const contact = await page.getByRole('region', { name: 'contact' }).boundingBox();
	const resume = await page.getByRole('region', { name: 'resume' }).boundingBox();
	expect(about && contact && resume).toBeTruthy();
	expect(contact!.x).toBeCloseTo(about!.x, 0);
	expect(contact!.y).toBeGreaterThan(about!.y);
	expect(resume!.x).toBeGreaterThan(about!.x);
	expect(resume!.y).toBeCloseTo(about!.y, 0);
	expect(resume!.height).toBeGreaterThan(about!.height + contact!.height - 20);
});

test('about page windows swap by dragging', async ({ page }) => {
	await page.emulateMedia({ reducedMotion: 'reduce' });
	await page.setViewportSize({ width: 1440, height: 900 });
	await page.goto('/about');

	const about = page.getByRole('region', { name: 'about' });
	const contact = page.getByRole('region', { name: 'contact' });
	const beforeAbout = await about.boundingBox();
	const beforeContact = await contact.boundingBox();
	expect(beforeAbout && beforeContact).toBeTruthy();

	const bar = await contact.locator('[data-drag-handle]').boundingBox();
	expect(bar).toBeTruthy();
	await page.mouse.move(bar!.x + bar!.width / 2, bar!.y + bar!.height / 2);
	await page.mouse.down();
	await page.mouse.move(bar!.x + bar!.width / 2, bar!.y + bar!.height / 2 - 200, { steps: 8 });
	await page.mouse.up();

	const afterAbout = await about.boundingBox();
	const afterContact = await contact.boundingBox();
	expect(afterContact!.y).toBeCloseTo(beforeAbout!.y, 0);
	expect(afterAbout!.y).toBeCloseTo(beforeContact!.y, 0);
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

test('home work window shows projects and case studies without clipping', async ({ page }) => {
	await page.emulateMedia({ reducedMotion: 'reduce' });
	await page.setViewportSize({ width: 1440, height: 900 });
	await page.goto('/');

	const work = page.getByRole('region', { name: 'work' });
	await expect(work.getByRole('heading', { name: 'Projects (1)' })).toBeVisible();
	await expect(work.getByRole('heading', { name: 'Case studies (1)' })).toBeVisible();

	const link = work.getByRole('link', { name: 'Open case study' });
	await expect(link).toBeVisible();
	const body = await work.locator('.window__body').boundingBox();
	const box = await link.boundingBox();
	expect(body && box).toBeTruthy();
	expect(box!.y + box!.height).toBeLessThanOrEqual(body!.y + body!.height + 1);
});

test('single cards split preview media and text side by side', async ({ page }) => {
	await page.emulateMedia({ reducedMotion: 'reduce' });
	await page.setViewportSize({ width: 1440, height: 900 });

	for (const path of ['/projects', '/case-studies']) {
		await page.goto(path);
		const media = await page.locator('article .aspect-video').first().boundingBox();
		const summary = await page.locator('article p').first().boundingBox();
		expect(media && summary).toBeTruthy();
		expect(media!.x + media!.width).toBeLessThanOrEqual(summary!.x);
		expect(Math.abs(media!.y - summary!.y)).toBeLessThan(media!.height);
	}
});
