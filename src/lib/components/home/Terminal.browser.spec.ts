import { expect, test } from 'vitest';
import { render } from 'vitest-browser-svelte';
import Terminal from './Terminal.svelte';

test('renders readable fallback text and mounts an xterm terminal', async () => {
	const screen = await render(Terminal, { projects: [], caseStudies: [] });

	await expect.element(screen.getByText(/guest@portfolio/).first()).toBeInTheDocument();
	await expect.poll(() => screen.container.querySelectorAll('.xterm').length).toBe(1);
});
