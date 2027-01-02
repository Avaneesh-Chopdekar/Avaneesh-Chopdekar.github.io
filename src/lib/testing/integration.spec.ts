import { existsSync, readFileSync } from 'node:fs';
import path from 'node:path';
import { describe, expect, it } from 'vitest';
import { GET } from '../../routes/sitemap.xml/+server';

const projectRoot = process.cwd();

function readFromBuild(relativePath: string): string {
	return readFileSync(path.join(projectRoot, 'build', relativePath), 'utf8');
}

describe('sitemap endpoint', () => {
	it('returns a sitemap with the static routes and content detail URLs', async () => {
		const requestEvent = new Request('http://localhost/sitemap.xml') as unknown as Parameters<
			typeof GET
		>[0];
		const response = await GET(requestEvent);
		expect(response.status).toBe(200);
		expect(response.headers.get('Content-Type')).toContain('application/xml');

		const xml = await response.text();
		expect(xml).toContain('<?xml version="1.0" encoding="UTF-8"?>');
		expect(xml).toContain('<loc>https://avaneesh-chopdekar.github.io/</loc>');
		expect(xml).toContain('<loc>https://avaneesh-chopdekar.github.io/projects</loc>');
		expect(xml).toContain('<loc>https://avaneesh-chopdekar.github.io/case-studies</loc>');
		expect(xml).toContain('<loc>https://avaneesh-chopdekar.github.io/about</loc>');
		expect(xml).toContain(
			'<loc>https://avaneesh-chopdekar.github.io/projects/todo-featured-project</loc>'
		);
		expect(xml).toContain(
			'<loc>https://avaneesh-chopdekar.github.io/case-studies/todo-case-study</loc>'
		);
	});
});

describe('static assets', () => {
	it('allows crawling and points to the sitemap', () => {
		const robots = readFileSync(path.join(projectRoot, 'static', 'robots.txt'), 'utf8');
		expect(robots).toContain('User-agent: *');
		expect(robots).toContain('Sitemap: https://avaneesh-chopdekar.github.io/sitemap.xml');
	});

	it('ships a self-contained noindex 404 page', () => {
		const notFound = readFileSync(path.join(projectRoot, 'static', '404.html'), 'utf8');
		expect(notFound).toContain('Page not found');
		expect(notFound).toContain('noindex, nofollow');
	});
});

describe('prerendered build output', () => {
	const hasBuild = existsSync(path.join(projectRoot, 'build', 'index.html'));

	it.skipIf(!hasBuild)('home HTML has one h1, canonical, OG image and no fake menu roles', () => {
		const html = readFromBuild('index.html');
		expect(html).toContain('<link rel="canonical" href="https://avaneesh-chopdekar.github.io/"/>');
		expect(html).toContain(
			'<meta property="og:image" content="https://avaneesh-chopdekar.github.io/og.png"/>'
		);
		expect(html).toContain('<h1 class="sr-only">Home — Avaneesh Chopdekar</h1>');
		expect(html).toContain('id="home-intro-title"');
		expect(html).toContain('id="home-work-title"');
		expect(html).toContain('id="home-terminal-title"');
		expect(html).toContain('id="home-work-projects"');
		expect(html).toContain('id="home-work-cases"');
		expect(html).toContain('TODO: Featured project');
		expect(html).toContain('TODO: Case study');
		expect(html).not.toContain('role="menu"');
		expect(html).not.toContain('role="menuitem"');
	});

	it.skipIf(!hasBuild)('every target=_blank anchor announces "opens in new tab"', () => {
		const html = readFromBuild('index.html');
		const targetBlankCount = (html.match(/target="_blank"/g) ?? []).length;
		expect(targetBlankCount).toBeGreaterThan(0);
		expect(html.match(/\(opens in new tab\)/g)?.length).toBe(targetBlankCount);
	});
});
