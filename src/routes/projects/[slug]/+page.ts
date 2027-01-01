import { error } from '@sveltejs/kit';
import { getProject, listProjects } from '#lib/content/content.js';
import type { PageLoad } from './$types';

export function entries() {
	return listProjects().map((project) => ({ slug: project.slug }));
}

export const load: PageLoad = ({ params }) => {
	const project = getProject(params.slug);
	if (!project) error(404, 'Project not found');
	return { project };
};
