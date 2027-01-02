import { expect, test } from 'vitest';
import { render } from 'vitest-browser-svelte';
import Terminal from './Terminal.svelte';

test('renders readable fallback text and mounts an xterm terminal', async () => {
	const screen = await render(Terminal);

	await expect
		.element(screen.getByText('Welcome to the portfolio terminal').first())
		.toBeInTheDocument();
	await expect.poll(() => screen.container.querySelectorAll('.xterm').length).toBe(1);
});
