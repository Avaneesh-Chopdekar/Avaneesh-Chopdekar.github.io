import { listCaseStudies } from '#lib/content/content.js';
import type { CaseStudyMedia, ContentLink } from '#lib/content/content.js';
import type { PageServerLoad } from './$types';

export type CaseStudySummary = {
	slug: string;
	title: string;
	summary: string;
	date: string;
	role: string;
	stack: string[];
	links: ContentLink[];
	media?: CaseStudyMedia;
};

export const load: PageServerLoad = () => ({
	caseStudies: listCaseStudies().map(
		({ slug, title, summary, date, role, stack, links, media }): CaseStudySummary => ({
			slug,
			title,
			summary,
			date,
			role,
			stack,
			links,
			media
		})
	)
});
