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

	await expect(screen).toContainText('guest@portfolio:~$');
	await expect(screen).toContainText('__,--');
	await expect(screen).toContainText('Catppuccin Mocha');
	await expect(screen).toContainText('Resolution');

	await terminal.locator('.xterm-helper-textarea').focus();
	await page.keyboard.type('help');
	await page.keyboard.press('Enter');
	await expect(screen).toContainText('Available commands');

	await page.keyboard.type('projects');
	await page.keyboard.press('Enter');
	await expect(screen).toContainText('todo-featured-project');
});

test('terminal scrolls within its window', async ({ page }) => {
	await page.goto('/');
	const terminal = page.getByRole('region', { name: 'terminal' });
	const viewport = terminal.locator('.xterm-viewport');

	await terminal.locator('.xterm-helper-textarea').focus();
	for (let i = 0; i < 8; i++) {
		await page.keyboard.type('help');
		await page.keyboard.press('Enter');
	}

	await expect.poll(() => viewport.evaluate((el) => el.scrollHeight > el.clientHeight)).toBe(true);
	const initialScroll = await viewport.evaluate((el) => el.scrollTop);
	expect(initialScroll).toBeGreaterThan(0);
	const box = await viewport.boundingBox();
	expect(box).toBeTruthy();
	await page.mouse.move(box!.x + box!.width / 2, box!.y + box!.height / 2);
	await page.mouse.wheel(0, -300);
	await expect.poll(() => viewport.evaluate((el) => el.scrollTop)).toBeLessThan(initialScroll);
});

test('fastfetch detects the browser platform', async ({ browser }) => {
	const context = await browser.newContext({
		userAgent:
			'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36'
	});
	const page = await context.newPage();
	await page.addInitScript(() => sessionStorage.setItem('portfolio-lockscreen-seen', '1'));
	await page.goto('/');

	await expect(page.getByRole('region', { name: 'terminal' }).locator('.xterm-rows')).toContainText(
		'Windows'
	);
	await context.close();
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

test('body never scrolls and the workspace fills the viewport width', async ({ page }) => {
	await page.emulateMedia({ reducedMotion: 'reduce' });
	await page.setViewportSize({ width: 1440, height: 900 });
	await page.goto('/');

	const info = await page.evaluate(() => ({
		bodyOverflow: getComputedStyle(document.body).overflow,
		htmlOverflow: getComputedStyle(document.documentElement).overflow,
		bodyScrollHeight: document.body.scrollHeight,
		innerHeight: window.innerHeight,
		gridLeft: document.querySelector('[data-tile-id]')?.getBoundingClientRect().left ?? 0,
		gridRight: [...document.querySelectorAll('[data-tile-id]')].reduce(
			(max, el) => Math.max(max, el.getBoundingClientRect().right),
			0
		),
		innerWidth: window.innerWidth
	}));

	expect(info.bodyOverflow).toBe('hidden');
	expect(info.htmlOverflow).toBe('hidden');
	expect(info.bodyScrollHeight).toBeLessThanOrEqual(info.innerHeight + 1);
	expect(info.gridLeft).toBeLessThan(24);
	expect(info.innerWidth - info.gridRight).toBeLessThan(24);
});

test('dragging a window title bar swaps it with the window to the right', async ({ page }) => {
	await page.emulateMedia({ reducedMotion: 'reduce' });
	await page.setViewportSize({ width: 1440, height: 900 });
	await page.goto('/');

	const intro = page.getByRole('region', { name: 'intro' });
	const terminal = page.getByRole('region', { name: 'terminal' });
	const beforeIntro = await intro.boundingBox();
	const beforeTerminal = await terminal.boundingBox();
	expect(beforeIntro && beforeTerminal).toBeTruthy();

	const bar = await intro.locator('[data-drag-handle]').boundingBox();
	expect(bar).toBeTruthy();
	await page.mouse.move(bar!.x + bar!.width / 2, bar!.y + bar!.height / 2);
	await page.mouse.down();
	await page.mouse.move(bar!.x + bar!.width / 2 + 220, bar!.y + bar!.height / 2, { steps: 8 });
	await page.mouse.up();

	const afterIntro = await intro.boundingBox();
	const afterTerminal = await terminal.boundingBox();
	expect(afterIntro!.x).toBeCloseTo(beforeTerminal!.x, 0);
	expect(afterTerminal!.x).toBeCloseTo(beforeIntro!.x, 0);
});

test('Super/Meta + arrow swaps the focused window', async ({ page }) => {
	await page.emulateMedia({ reducedMotion: 'reduce' });
	await page.setViewportSize({ width: 1440, height: 900 });
	await page.goto('/');

	const intro = page.getByRole('region', { name: 'intro' });
	const terminal = page.getByRole('region', { name: 'terminal' });
	const beforeIntro = await intro.boundingBox();
	const beforeTerminal = await terminal.boundingBox();
	expect(beforeIntro && beforeTerminal).toBeTruthy();

	await intro.locator('a').first().focus();
	await page.keyboard.press('Meta+ArrowRight');

	const afterIntro = await intro.boundingBox();
	expect(afterIntro!.x).toBeCloseTo(beforeTerminal!.x, 0);
});

test('shortcuts button opens and closes the shortcuts dialog', async ({ page }) => {
	await page.goto('/');

	await page.getByRole('button', { name: 'Keyboard shortcuts' }).click();
	const dialog = page.getByRole('dialog', { name: 'Shortcuts' });
	await expect(dialog).toBeVisible();
	await expect(dialog).toContainText('Swap focused window');
	await expect(dialog).toContainText('Drag a window title bar');

	await page.keyboard.press('Escape');
	await expect(dialog).toBeHidden();
});
