export type ToastTone = 'success' | 'info';

export interface Toast {
	id: number;
	message: string;
	tone: ToastTone;
}

const MAX_TOASTS = 3;

class ToastState {
	items = $state<Toast[]>([]);
	#nextId = 1;

	push(message: string, tone: ToastTone = 'info'): number {
		const id = this.#nextId++;
		this.items.push({ id, message, tone });
		if (this.items.length > MAX_TOASTS) this.items.splice(0, this.items.length - MAX_TOASTS);
		return id;
	}

	dismiss(id: number): void {
		this.items = this.items.filter((toast) => toast.id !== id);
	}
}

/** Global, small toast queue. Only real user events should call push(). */
export const toasts = new ToastState();
