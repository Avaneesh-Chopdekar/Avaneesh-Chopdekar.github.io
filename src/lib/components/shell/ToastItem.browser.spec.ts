import { expect, test, vi } from 'vitest';
import { render } from 'vitest-browser-svelte';
import ToastItem from './ToastItem.svelte';
import { toasts } from '#lib/stores/toasts.svelte.js';

test('renders the toast message and a dismiss button', async () => {
	const screen = await render(ToastItem, {
		toast: { id: 1, message: 'Saved', tone: 'success' }
	});

	await expect.element(screen.getByText('Saved')).toBeInTheDocument();
	await expect
		.element(screen.getByRole('button', { name: 'Dismiss notification' }))
		.toBeInTheDocument();
});

test('the dismiss button removes the toast', async () => {
	const dismissSpy = vi.spyOn(toasts, 'dismiss');
	const screen = await render(ToastItem, {
		toast: { id: 42, message: 'Saved', tone: 'success' }
	});

	await expect.element(screen.getByText('Saved')).toBeInTheDocument();
	await screen.getByRole('button', { name: 'Dismiss notification' }).click();
	await vi.waitFor(() => expect(dismissSpy).toHaveBeenCalledWith(42));
});
