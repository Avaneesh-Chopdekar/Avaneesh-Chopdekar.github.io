import { error } from '@sveltejs/kit';
import { getCaseStudy, listCaseStudies } from '#lib/content/content.js';
import type { PageLoad } from './$types';

export function entries() {
	return listCaseStudies().map((study) => ({ slug: study.slug }));
}

export const load: PageLoad = ({ params }) => {
	const study = getCaseStudy(params.slug);
	if (!study) error(404, 'Case study not found');
	return { study };
};
