import { expect, test } from '@playwright/test';

test('home tiles the intro, work carousels, and terminal windows', async ({ page }) => {
	const errors: string[] = [];
	page.on('pageerror', (error) => errors.push(error.message));

	await page.goto('/');

	const intro = page.getByRole('region', { name: 'intro' });
	const projects = page.getByRole('region', { name: 'projects' });
	const caseStudies = page.getByRole('region', { name: 'case studies' });
	const terminal = page.getByRole('region', { name: 'terminal' });

	await expect(intro).toBeVisible();
	await expect(projects).toBeVisible();
	await expect(caseStudies).toBeVisible();
	await expect(terminal).toBeVisible();

	await expect(projects.locator('.embla__slide').first()).toBeVisible();
	await expect(projects.getByRole('link', { name: 'Open project' }).first()).toBeVisible();
	await expect(caseStudies.locator('.embla__slide').first()).toBeVisible();
	await expect(caseStudies.getByRole('link', { name: 'Open case study' }).first()).toBeVisible();

	await expect(terminal.locator('.xterm')).toBeVisible();
	expect(errors).toEqual([]);
});

test('tiled windows form a two-column grid on desktop and stack on mobile', async ({ page }) => {
	await page.setViewportSize({ width: 1440, height: 900 });
	await page.goto('/');

	const intro = await page.getByRole('region', { name: 'intro' }).boundingBox();
	const projects = await page.getByRole('region', { name: 'projects' }).boundingBox();
	expect(intro && projects).toBeTruthy();
	expect(projects!.x).toBeGreaterThan(intro!.x);
	expect(Math.abs(projects!.y - intro!.y)).toBeLessThan(4);

	await page.setViewportSize({ width: 360, height: 640 });
	const stackedIntro = await page.getByRole('region', { name: 'intro' }).boundingBox();
	const stackedProjects = await page.getByRole('region', { name: 'projects' }).boundingBox();
	expect(stackedIntro && stackedProjects).toBeTruthy();
	expect(Math.abs(stackedProjects!.x - stackedIntro!.x)).toBeLessThan(4);
	expect(stackedProjects!.y).toBeGreaterThan(stackedIntro!.y);
});
