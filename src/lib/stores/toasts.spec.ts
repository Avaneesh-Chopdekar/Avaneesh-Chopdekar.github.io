import { beforeEach, describe, expect, it } from 'vitest';
import { toasts } from './toasts.svelte.js';

describe('toasts store', () => {
	beforeEach(() => {
		toasts.items.length = 0;
	});

	it('pushes messages with an id and tone', () => {
		const id = toasts.push('Saved', 'success');

		expect(id).toBe(1);
		expect(toasts.items).toEqual([{ id: 1, message: 'Saved', tone: 'success' }]);
	});

	it('dismisses a toast by id', () => {
		const id = toasts.push('Hello');
		toasts.dismiss(id);

		expect(toasts.items).toHaveLength(0);
	});

	it('caps the queue at three toasts', () => {
		toasts.push('One');
		toasts.push('Two');
		toasts.push('Three');
		toasts.push('Four');

		expect(toasts.items.map((toast) => toast.message)).toEqual(['Two', 'Three', 'Four']);
	});
});
