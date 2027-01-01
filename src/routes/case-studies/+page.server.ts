import { listCaseStudies } from '#lib/content/content.js';
import type { ContentLink } from '#lib/content/content.js';
import type { PageServerLoad } from './$types';

export type CaseStudySummary = {
	slug: string;
	title: string;
	summary: string;
	date: string;
	role: string;
	stack: string[];
	links: ContentLink[];
};

export const load: PageServerLoad = () => ({
	caseStudies: listCaseStudies().map(
		({ slug, title, summary, date, role, stack, links }): CaseStudySummary => ({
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
