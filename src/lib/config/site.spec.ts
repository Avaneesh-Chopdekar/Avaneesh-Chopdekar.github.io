import { describe, expect, it } from 'vitest';
import { getActiveWorkspace, workspaces } from './site.js';

describe('workspaces', () => {
	it('uses shortcuts 1-4 exactly once', () => {
		expect(workspaces.map((workspace) => workspace.shortcut)).toEqual(['1', '2', '3', '4']);
	});

	it('resolves root and detail paths to their workspace', () => {
		expect(getActiveWorkspace('/')?.id).toBe('home');
		expect(getActiveWorkspace('/projects')?.id).toBe('projects');
		expect(getActiveWorkspace('/projects/my-app')?.id).toBe('projects');
		expect(getActiveWorkspace('/case-studies/deep-dive')?.id).toBe('case-studies');
		expect(getActiveWorkspace('/about')?.id).toBe('about');
	});

	it('returns undefined for unknown paths', () => {
		expect(getActiveWorkspace('/nope')).toBeUndefined();
		expect(getActiveWorkspace('/projects-archive')).toBeUndefined();
	});
});
