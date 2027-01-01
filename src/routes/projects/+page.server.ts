import { listProjects } from '#lib/content/content.js';
import type { ContentLink } from '#lib/content/content.js';
import type { PageServerLoad } from './$types';

export type ProjectSummary = {
	slug: string;
	title: string;
	summary: string;
	date: string;
	role?: string;
	stack: string[];
	links: ContentLink[];
};

export const load: PageServerLoad = () => ({
	projects: listProjects().map(
		({ slug, title, summary, date, role, stack, links }): ProjectSummary => ({
			slug,
			title,
			summary,
			date,
			role,
			stack,
			links
		})
	)
});
