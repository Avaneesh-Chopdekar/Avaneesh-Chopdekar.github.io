import { expect, test } from './fixtures';

test('home tiles the intro, work, and terminal windows', async ({ page }) => {
	const errors: string[] = [];
	page.on('pageerror', (error) => errors.push(error.message));

	await page.goto('/');

	const intro = page.getByRole('region', { name: 'intro' });
	const work = page.getByRole('region', { name: 'work' });
	const terminal = page.getByRole('region', { name: 'terminal' });

	await expect(intro).toBeVisible();
	await expect(work).toBeVisible();
	await expect(terminal).toBeVisible();

	await expect(work.locator('.embla__slide').first()).toBeVisible();
	await expect(work.getByRole('link', { name: 'Open project' }).first()).toBeVisible();
	await expect(work.getByRole('link', { name: 'Open case study' }).first()).toBeVisible();

	await expect(terminal.locator('.xterm')).toBeVisible();
	expect(errors).toEqual([]);
});

test('terminal boots with fastfetch info and responds to commands', async ({ page }) => {
	await page.goto('/');
	const terminal = page.getByRole('region', { name: 'terminal' });
	const screen = terminal.locator('.xterm-rows');

	await expect(screen).toContainText('guest@portfolio');
	await expect(screen).toContainText('Resolution');

	await terminal.locator('.xterm-helper-textarea').focus();
	await page.keyboard.type('help');
	await page.keyboard.press('Enter');
	await expect(screen).toContainText('Available commands');

	await page.keyboard.type('projects');
	await page.keyboard.press('Enter');
	await expect(screen).toContainText('todo-featured-project');
});

test('tiled windows form a two-column grid on desktop and stack on mobile', async ({ page }) => {
	await page.emulateMedia({ reducedMotion: 'reduce' });
	await page.setViewportSize({ width: 1440, height: 900 });
	await page.goto('/');
	await expect(page.locator('.terminal-mount .xterm')).toBeVisible();

	const intro = await page.getByRole('region', { name: 'intro' }).boundingBox();
	const work = await page.getByRole('region', { name: 'work' }).boundingBox();
	const terminal = await page.getByRole('region', { name: 'terminal' }).boundingBox();
	expect(intro && work && terminal).toBeTruthy();
	expect(work!.x).toBeCloseTo(intro!.x, 0);
	expect(work!.y).toBeGreaterThan(intro!.y);
	expect(terminal!.x).toBeGreaterThan(intro!.x);
	expect(terminal!.height).toBeGreaterThan(work!.height);

	const mount = await page.locator('.terminal-mount').boundingBox();
	const body = await page
		.getByRole('region', { name: 'terminal' })
		.locator('.window__body')
		.boundingBox();
	expect(mount && body).toBeTruthy();
	expect(Math.abs(mount!.height - (body!.height - 24))).toBeLessThan(4);

	await page.setViewportSize({ width: 360, height: 640 });
	const stackedIntro = await page.getByRole('region', { name: 'intro' }).boundingBox();
	const stackedWork = await page.getByRole('region', { name: 'work' }).boundingBox();
	const stackedTerminal = await page.getByRole('region', { name: 'terminal' }).boundingBox();
	expect(stackedIntro && stackedWork && stackedTerminal).toBeTruthy();
	expect(Math.abs(stackedWork!.x - stackedIntro!.x)).toBeLessThan(4);
	expect(stackedWork!.y).toBeGreaterThan(stackedIntro!.y);
	expect(stackedTerminal!.y).toBeGreaterThan(stackedWork!.y);
});
