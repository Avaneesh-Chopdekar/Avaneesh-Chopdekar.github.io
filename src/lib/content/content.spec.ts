import { describe, expect, it } from 'vitest';
import type { Component } from 'svelte';
import {
	formatContentDate,
	listCaseStudies,
	listProjects,
	parseEntries,
	validateCaseStudyFrontmatter,
	validateProjectFrontmatter
} from './content.js';

const Dummy = (() => null) as unknown as Component;

const validProject = {
	title: '  Project A  ',
	summary: 'Summary A',
	date: new Date(Date.UTC(2027, 0, 2)),
	stack: [' TypeScript '],
	links: [{ label: 'Live', href: 'https://example.com' }],
	extra: 'stripped'
};

describe('validateProjectFrontmatter', () => {
	it('normalises valid frontmatter and strips unknown fields', () => {
		const entry = validateProjectFrontmatter(validProject, 'test.md');

		expect(entry).toEqual({
			title: 'Project A',
			summary: 'Summary A',
			date: '2027-01-02',
			role: undefined,
			media: undefined,
			github: undefined,
			liveUrl: undefined,
			tags: [],
			stack: ['TypeScript'],
			links: [{ label: 'Live', href: 'https://example.com' }],
			draft: false
		});
		expect('extra' in entry).toBe(false);
	});

	it('accepts media, github, liveUrl, and concept tags', () => {
		const entry = validateProjectFrontmatter(
			{
				...validProject,
				media: {
					src: '/media/projects/a/demo.mp4',
					alt: 'Demo of A',
					orientation: 'portrait'
				},
				github: 'https://github.com/example/a',
				liveUrl: 'https://a.example.com',
				tags: ['offline-first', 'accessibility']
			},
			'test.md'
		);

		expect(entry.media).toEqual({
			src: '/media/projects/a/demo.mp4',
			alt: 'Demo of A',
			orientation: 'portrait',
			poster: undefined
		});
		expect(entry.github).toBe('https://github.com/example/a');
		expect(entry.liveUrl).toBe('https://a.example.com');
		expect(entry.tags).toEqual(['offline-first', 'accessibility']);
	});

	it('rejects bad media orientation and non-http github/live URLs', () => {
		expect(() =>
			validateProjectFrontmatter(
				{
					...validProject,
					media: { src: '/media/a.mp4', alt: 'A', orientation: 'square' }
				},
				'test.md'
			)
		).toThrow(/orientation/);
		expect(() =>
			validateProjectFrontmatter({ ...validProject, github: 'ftp://example.com/a' }, 'test.md')
		).toThrow(/github.*http/);
		expect(() =>
			validateProjectFrontmatter({ ...validProject, liveUrl: '/relative' }, 'test.md')
		).toThrow(/liveUrl.*http/);
	});

	it('accepts an optional role', () => {
		expect(validateProjectFrontmatter({ ...validProject, role: 'Lead' }, 'test.md').role).toBe(
			'Lead'
		);
	});

	it('rejects missing or blank required fields', () => {
		expect(() => validateProjectFrontmatter({ ...validProject, title: '  ' }, 'test.md')).toThrow(
			/title/
		);
		expect(() => validateProjectFrontmatter({ date: '2027-01-02' }, 'test.md')).toThrow(/required/);
	});

	it('rejects unreal or malformed dates', () => {
		expect(() =>
			validateProjectFrontmatter({ ...validProject, date: '2027-02-30' }, 'test.md')
		).toThrow(/not a real calendar date/);
		expect(() =>
			validateProjectFrontmatter({ ...validProject, date: 'Jan 2027' }, 'test.md')
		).toThrow(/YYYY-MM-DD/);
	});

	it('rejects unsafe link hrefs and malformed stack', () => {
		expect(() =>
			validateProjectFrontmatter(
				{ ...validProject, links: [{ label: 'X', href: 'javascript:alert(1)' }] },
				'test.md'
			)
		).toThrow(/links\[0\]\.href/);
		expect(() =>
			validateProjectFrontmatter({ ...validProject, stack: 'TypeScript' }, 'test.md')
		).toThrow(/stack/);
	});
});

describe('validateCaseStudyFrontmatter', () => {
	it('accepts featured media', () => {
		const entry = validateCaseStudyFrontmatter(
			{
				...validProject,
				role: 'Solo',
				media: {
					src: '/media/case-studies/a/diagram.gif',
					alt: 'Architecture diagram',
					orientation: 'landscape'
				}
			},
			'test.md'
		);

		expect(entry.media?.src).toBe('/media/case-studies/a/diagram.gif');
		expect(entry.media?.orientation).toBe('landscape');
	});

	it('requires a role', () => {
		expect(() => validateCaseStudyFrontmatter(validProject, 'test.md')).toThrow(
			/"role" is required/
		);
		expect(validateCaseStudyFrontmatter({ ...validProject, role: 'Solo' }, 'test.md').role).toBe(
			'Solo'
		);
	});
});

describe('parseEntries', () => {
	const modules = {
		'/src/content/projects/older.md': {
			default: Dummy,
			metadata: { ...validProject, title: 'Older', date: '2026-12-31' }
		},
		'/src/content/projects/newer.md': {
			default: Dummy,
			metadata: { ...validProject, title: 'Newer', date: '2027-01-02', draft: true }
		}
	};

	it('extracts slugs and sorts by date descending', () => {
		const entries = parseEntries(modules, validateProjectFrontmatter);

		expect(entries.map((entry) => entry.slug)).toEqual(['newer', 'older']);
		expect(entries[0]?.component).toBe(Dummy);
	});

	it('excludes drafts when includeDrafts is false', () => {
		const entries = parseEntries(modules, validateProjectFrontmatter, { includeDrafts: false });

		expect(entries.map((entry) => entry.slug)).toEqual(['older']);
	});

	it('rejects invalid slugs and missing components', () => {
		expect(() =>
			parseEntries(
				{ '/src/content/projects/Bad_Slug.md': { default: Dummy, metadata: validProject } },
				validateProjectFrontmatter
			)
		).toThrow(/Invalid content slug/);
		expect(() =>
			parseEntries(
				{
					'/src/content/projects/ok.md': {
						default: undefined as unknown as Component,
						metadata: validProject
					}
				},
				validateProjectFrontmatter
			)
		).toThrow(/no default component/);
	});
});

describe('formatContentDate', () => {
	it('formats ISO dates for display', () => {
		expect(formatContentDate('2027-01-01')).toBe('1 Jan 2027');
	});
});

describe('glob-backed lists', () => {
	it('return arrays (empty until real content lands)', () => {
		expect(Array.isArray(listProjects())).toBe(true);
		expect(Array.isArray(listCaseStudies())).toBe(true);
	});
});
