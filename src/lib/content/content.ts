import type { Component } from 'svelte';

export interface ContentLink {
	label: string;
	href: string;
}

export interface BaseFrontmatter {
	title: string;
	summary: string;
	/** ISO date (YYYY-MM-DD), normalised from YAML strings or Dates. */
	date: string;
	stack: string[];
	links: ContentLink[];
	draft: boolean;
}

export type MediaOrientation = 'landscape' | 'portrait';

/**
 * Preview media for a project or case study. Put files under
 * `static/media/projects/<slug>/` or `static/media/case-studies/<slug>/` and
 * reference them by root-relative path, e.g. `/media/projects/<slug>/demo.mp4`
 * (or a `.gif`/`.webm`/image).
 */
export interface ContentMedia {
	src: string;
	alt: string;
	orientation: MediaOrientation;
	poster?: string;
}

export type ProjectMedia = ContentMedia;
export type CaseStudyMedia = ContentMedia;

export interface ProjectFrontmatter extends BaseFrontmatter {
	role?: string;
	media?: ProjectMedia;
	github?: string;
	liveUrl?: string;
	/** Concept tags (distinct from the `stack` of technologies). */
	tags: string[];
}

export interface CaseStudyFrontmatter extends BaseFrontmatter {
	role: string;
	media?: CaseStudyMedia;
}

export type ContentEntry<TFrontmatter> = TFrontmatter & {
	slug: string;
	component: Component;
};

export type ProjectEntry = ContentEntry<ProjectFrontmatter>;
export type CaseStudyEntry = ContentEntry<CaseStudyFrontmatter>;

interface RawContentModule {
	default: Component;
	metadata?: unknown;
}

export interface ListOptions {
	/** Defaults to true in dev and false in production builds. */
	includeDrafts?: boolean;
}

function fail(context: string, message: string): never {
	throw new Error(`Invalid frontmatter in ${context}: ${message}`);
}

function asRecord(value: unknown, context: string): Record<string, unknown> {
	if (typeof value !== 'object' || value === null || Array.isArray(value)) {
		fail(context, 'expected a frontmatter object');
	}
	return value as Record<string, unknown>;
}

function stringField(
	record: Record<string, unknown>,
	key: string,
	context: string,
	required: boolean
): string | undefined {
	const value = record[key];
	if (value === undefined) {
		if (required) fail(context, `"${key}" is required`);
		return undefined;
	}
	if (typeof value !== 'string' || value.trim() === '') {
		fail(context, `"${key}" must be a non-empty string`);
	}
	return value.trim();
}

function dateField(record: Record<string, unknown>, context: string): string {
	const value = record.date;
	if (value === undefined) fail(context, '"date" is required');

	let year: number;
	let month: number;
	let day: number;

	if (value instanceof Date) {
		if (Number.isNaN(value.getTime())) fail(context, '"date" is not a valid date');
		year = value.getUTCFullYear();
		month = value.getUTCMonth() + 1;
		day = value.getUTCDate();
	} else if (typeof value === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(value.trim())) {
		const parsed = value.trim().split('-').map(Number);
		year = parsed[0];
		month = parsed[1];
		day = parsed[2];
		const check = new Date(Date.UTC(year, month - 1, day));
		if (
			check.getUTCFullYear() !== year ||
			check.getUTCMonth() !== month - 1 ||
			check.getUTCDate() !== day
		) {
			fail(context, `"date" "${value}" is not a real calendar date`);
		}
	} else {
		fail(context, '"date" must be a YYYY-MM-DD string or a date');
	}

	const pad = (part: number) => String(part).padStart(2, '0');
	return `${year}-${pad(month)}-${pad(day)}`;
}

function stringArrayField(record: Record<string, unknown>, key: string, context: string): string[] {
	const value = record[key];
	if (value === undefined) return [];
	if (
		!Array.isArray(value) ||
		value.some((item) => typeof item !== 'string' || item.trim() === '')
	) {
		fail(context, `"${key}" must be an array of non-empty strings`);
	}
	return value.map((item) => (item as string).trim());
}

function linksField(record: Record<string, unknown>, context: string): ContentLink[] {
	const value = record.links;
	if (value === undefined) return [];
	if (!Array.isArray(value)) fail(context, '"links" must be an array');

	return value.map((item, index) => {
		const link = asRecord(item, `${context} links[${index}]`);
		const label = stringField(link, 'label', context, true) as string;
		const href = stringField(link, 'href', context, true) as string;
		if (!href.startsWith('/') && !/^(https?:\/\/|mailto:)/.test(href)) {
			fail(
				context,
				`"links[${index}].href" must be an http(s) or mailto URL or a root-relative path`
			);
		}
		return { label, href };
	});
}

function booleanField(record: Record<string, unknown>, key: string, context: string): boolean {
	const value = record[key];
	if (value === undefined) return false;
	if (typeof value !== 'boolean') fail(context, `"${key}" must be a boolean`);
	return value;
}

function webUrlField(
	record: Record<string, unknown>,
	key: string,
	context: string
): string | undefined {
	const value = stringField(record, key, context, false);
	if (value === undefined) return undefined;
	try {
		const url = new URL(value);
		if (url.protocol !== 'https:' && url.protocol !== 'http:') throw new Error();
	} catch {
		fail(context, `"${key}" must be an http(s) URL`);
	}
	return value;
}

function mediaSrcField(value: string, key: string, context: string): string {
	if (!value.startsWith('/') && !/^https:\/\//.test(value)) {
		fail(context, `"${key}" must be a root-relative path or https URL`);
	}
	return value;
}

function mediaField(record: Record<string, unknown>, context: string): ContentMedia | undefined {
	if (record.media === undefined) return undefined;
	const media = asRecord(record.media, `${context} media`);
	const orientation = stringField(media, 'orientation', context, true);
	if (orientation !== 'landscape' && orientation !== 'portrait') {
		fail(context, '"media.orientation" must be "landscape" or "portrait"');
	}
	const poster = stringField(media, 'poster', context, false);
	return {
		src: mediaSrcField(stringField(media, 'src', context, true) as string, 'media.src', context),
		alt: stringField(media, 'alt', context, true) as string,
		orientation,
		poster: poster === undefined ? undefined : mediaSrcField(poster, 'media.poster', context)
	};
}

function parseBaseFrontmatter(metadata: unknown, context: string): BaseFrontmatter {
	const record = asRecord(metadata, context);

	return {
		title: stringField(record, 'title', context, true) as string,
		summary: stringField(record, 'summary', context, true) as string,
		date: dateField(record, context),
		stack: stringArrayField(record, 'stack', context),
		links: linksField(record, context),
		draft: booleanField(record, 'draft', context)
	};
}

export function validateProjectFrontmatter(metadata: unknown, context: string): ProjectFrontmatter {
	const record = asRecord(metadata, context);
	return {
		...parseBaseFrontmatter(metadata, context),
		role: stringField(record, 'role', context, false),
		media: mediaField(record, context),
		github: webUrlField(record, 'github', context),
		liveUrl: webUrlField(record, 'liveUrl', context),
		tags: stringArrayField(record, 'tags', context)
	};
}

export function validateCaseStudyFrontmatter(
	metadata: unknown,
	context: string
): CaseStudyFrontmatter {
	const record = asRecord(metadata, context);
	return {
		...parseBaseFrontmatter(metadata, context),
		role: stringField(record, 'role', context, true) as string,
		media: mediaField(record, context)
	};
}

const slugPattern = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;

export function parseEntries<TFrontmatter extends BaseFrontmatter>(
	modules: Record<string, RawContentModule>,
	validate: (metadata: unknown, context: string) => TFrontmatter,
	options: ListOptions = {}
): ContentEntry<TFrontmatter>[] {
	const includeDrafts = options.includeDrafts ?? true;

	return Object.entries(modules)
		.sort(([pathA], [pathB]) => pathA.localeCompare(pathB))
		.map(([path, module]) => {
			const slug = path.split('/').pop()?.replace(/\.md$/, '') ?? '';
			if (!slugPattern.test(slug)) {
				throw new Error(`Invalid content slug "${slug}" from ${path}`);
			}
			if (typeof module.default !== 'function') {
				throw new Error(`Content module ${path} has no default component export`);
			}
			return { ...validate(module.metadata, path), slug, component: module.default };
		})
		.filter((entry) => includeDrafts || !entry.draft)
		.sort((a, b) => b.date.localeCompare(a.date) || a.slug.localeCompare(b.slug));
}

const projectModules = import.meta.glob<RawContentModule>('/src/content/projects/*.md', {
	eager: true
});

const caseStudyModules = import.meta.glob<RawContentModule>('/src/content/case-studies/*.md', {
	eager: true
});

function shouldIncludeDrafts(options: ListOptions): boolean {
	return options.includeDrafts ?? import.meta.env.DEV;
}

export function listProjects(options: ListOptions = {}): ProjectEntry[] {
	return parseEntries(projectModules, validateProjectFrontmatter, {
		includeDrafts: shouldIncludeDrafts(options)
	});
}

export function getProject(slug: string, options: ListOptions = {}): ProjectEntry | undefined {
	return listProjects(options).find((entry) => entry.slug === slug);
}

export function listCaseStudies(options: ListOptions = {}): CaseStudyEntry[] {
	return parseEntries(caseStudyModules, validateCaseStudyFrontmatter, {
		includeDrafts: shouldIncludeDrafts(options)
	});
}

export function getCaseStudy(slug: string, options: ListOptions = {}): CaseStudyEntry | undefined {
	return listCaseStudies(options).find((entry) => entry.slug === slug);
}

const displayDate = new Intl.DateTimeFormat('en-GB', {
	day: 'numeric',
	month: 'short',
	year: 'numeric',
	timeZone: 'UTC'
});

/** Format a normalised YYYY-MM-DD date for display, e.g. "1 Jan 2027". */
export function formatContentDate(isoDate: string): string {
	return displayDate.format(new Date(`${isoDate}T00:00:00Z`));
}
