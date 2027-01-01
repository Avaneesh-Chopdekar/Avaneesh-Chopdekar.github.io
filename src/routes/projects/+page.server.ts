import { listProjects } from '#lib/content/content.js';
import type { ContentLink, ProjectMedia } from '#lib/content/content.js';
import type { PageServerLoad } from './$types';

export type ProjectSummary = {
	slug: string;
	title: string;
	summary: string;
	date: string;
	role?: string;
	stack: string[];
	tags: string[];
	links: ContentLink[];
	media?: ProjectMedia;
	github?: string;
	liveUrl?: string;
};

export const load: PageServerLoad = () => ({
	projects: listProjects().map(
		({
			slug,
			title,
			summary,
			date,
			role,
			stack,
			tags,
			links,
			media,
			github,
			liveUrl
		}): ProjectSummary => ({
			slug,
			title,
			summary,
			date,
			role,
			stack,
			tags,
			links,
			media,
			github,
			liveUrl
		})
	)
});
