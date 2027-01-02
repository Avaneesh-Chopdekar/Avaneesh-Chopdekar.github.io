import type { RequestHandler } from '@sveltejs/kit';
import { site } from '#lib/config/site.js';
import { listCaseStudies, listProjects } from '#lib/content/content.js';

export const prerender = true;

const staticPaths = ['/', '/projects', '/case-studies', '/about'];

function urlEntry(path: string): string {
	const loc = new URL(path, site.url).href;
	return `  <url>\n    <loc>${loc}</loc>\n  </url>`;
}

export const GET: RequestHandler = () => {
	const contentPaths = [
		...listProjects().map((project) => `/projects/${project.slug}`),
		...listCaseStudies().map((study) => `/case-studies/${study.slug}`)
	];

	const xml = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${[...staticPaths, ...contentPaths].map(urlEntry).join('\n')}
</urlset>
`;

	return new Response(xml, {
		headers: {
			'Content-Type': 'application/xml; charset=utf-8',
			'Cache-Control': 'public, max-age=3600'
		}
	});
};
