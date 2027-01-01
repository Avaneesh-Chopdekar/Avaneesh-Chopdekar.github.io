import { describe, expect, it } from 'vitest';
import { validateProjectFrontmatter } from './content.js';
import Fixture, { metadata } from './__fixtures__/fixture-project.md';

describe('mdsvex fixture', () => {
	it('compiles markdown to a component with typed metadata', () => {
		expect(typeof Fixture).toBe('function');

		const entry = validateProjectFrontmatter(metadata, 'fixture-project.md');
		expect(entry.title).toBe('Fixture Project');
		expect(entry.date).toBe('2027-01-01');
		expect(entry.draft).toBe(true);
		expect(entry.stack).toEqual(['TypeScript', 'Svelte']);
	});
});
