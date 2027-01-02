import { shortcuts } from './shortcuts.svelte.js';

export type Direction = 'left' | 'right' | 'up' | 'down';

const DRAG_THRESHOLD = 40;

/** Shared drag-to-swap and keyboard-swap logic for tiled window grids. */
export class TilingState {
	order = $state<string[]>([]);
	activeTile = $state<string | null>(null);
	draggingTile = $state<string | null>(null);
	dragOffset = $state({ x: 0, y: 0 });
	#grid: HTMLElement | null = null;
	#dragStart = { x: 0, y: 0 };

	attach(node: HTMLElement) {
		this.#grid = node;
		this.sync();
	}

	elements() {
		return this.#grid ? [...this.#grid.querySelectorAll<HTMLElement>('[data-tile-id]')] : [];
	}

	sync() {
		const ids = this.elements()
			.map((element) => element.dataset.tileId)
			.filter((id): id is string => !!id);
		const next = this.order.filter((id) => ids.includes(id));
		for (const id of ids) if (!next.includes(id)) next.push(id);
		if (next.join('|') !== this.order.join('|')) this.order = next;
		if (!this.activeTile || !ids.includes(this.activeTile)) this.activeTile = ids.at(-1) ?? null;
	}

	#directionFromDelta(dx: number, dy: number): Direction | null {
		if (Math.max(Math.abs(dx), Math.abs(dy)) < DRAG_THRESHOLD) return null;
		if (Math.abs(dx) >= Math.abs(dy)) return dx > 0 ? 'right' : 'left';
		return dy > 0 ? 'down' : 'up';
	}

	#findNeighbor(id: string, direction: Direction): string | null {
		if (!this.#grid) return null;
		const source = this.#grid.querySelector<HTMLElement>(`[data-tile-id="${id}"]`);
		if (!source) return null;
		const from = source.getBoundingClientRect();
		const ac = { x: from.left + from.width / 2, y: from.top + from.height / 2 };
		let best: { id: string; distance: number } | null = null;

		for (const element of this.elements()) {
			const candidate = element.dataset.tileId;
			if (!candidate || candidate === id) continue;
			const to = element.getBoundingClientRect();
			const dx = to.left + to.width / 2 - ac.x;
			const dy = to.top + to.height / 2 - ac.y;
			const valid =
				direction === 'right'
					? dx > 0
					: direction === 'left'
						? dx < 0
						: direction === 'down'
							? dy > 0
							: dy < 0;
			if (!valid) continue;
			const distance =
				direction === 'left' || direction === 'right'
					? Math.abs(dx) + Math.abs(dy) * 2
					: Math.abs(dy) + Math.abs(dx) * 2;
			if (!best || distance < best.distance) best = { id: candidate, distance };
		}
		return best?.id ?? null;
	}

	swap(id: string, direction: Direction) {
		const neighbor = this.#findNeighbor(id, direction);
		if (!neighbor) return;
		const from = this.order.indexOf(id);
		const to = this.order.indexOf(neighbor);
		if (from < 0 || to < 0) return;
		[this.order[from], this.order[to]] = [this.order[to], this.order[from]];
		this.activeTile = id;
	}

	#isDesktop() {
		return window.matchMedia('(min-width: 768px)').matches;
	}

	onPointerDown = (event: PointerEvent) => {
		// Touch scrolling on mobile must never trigger a window swap.
		if (!this.#isDesktop()) return;
		if (event.button !== 0 || this.draggingTile || shortcuts.open) return;
		const target = event.target as Element | null;
		if (!target?.closest('[data-drag-handle]')) return;
		const tile = target.closest('[data-tile-id]')?.getAttribute('data-tile-id');
		if (!tile) return;
		this.draggingTile = tile;
		this.activeTile = tile;
		this.#dragStart = { x: event.clientX, y: event.clientY };
		this.dragOffset = { x: 0, y: 0 };
	};

	onPointerMove = (event: PointerEvent) => {
		if (!this.draggingTile) return;
		this.dragOffset = {
			x: event.clientX - this.#dragStart.x,
			y: event.clientY - this.#dragStart.y
		};
	};

	onPointerUp = (event: PointerEvent) => {
		if (!this.draggingTile) return;
		const id = this.draggingTile;
		const direction = this.#directionFromDelta(
			event.clientX - this.#dragStart.x,
			event.clientY - this.#dragStart.y
		);
		this.draggingTile = null;
		this.dragOffset = { x: 0, y: 0 };
		if (direction) this.swap(id, direction);
	};

	onFocusIn = (event: FocusEvent) => {
		const target = event.target as Element | null;
		const tile = target?.closest('[data-tile-id]')?.getAttribute('data-tile-id');
		if (tile) this.activeTile = tile;
	};

	onKeyDown = (event: KeyboardEvent) => {
		if (!this.#isDesktop() || shortcuts.open) return;
		if (!event.metaKey || event.repeat || event.shiftKey || event.ctrlKey || event.altKey) return;
		const direction: Direction | null =
			event.key === 'ArrowLeft'
				? 'left'
				: event.key === 'ArrowRight'
					? 'right'
					: event.key === 'ArrowUp'
						? 'up'
						: event.key === 'ArrowDown'
							? 'down'
							: null;
		if (!direction || !this.activeTile) return;
		event.preventDefault();
		this.swap(this.activeTile, direction);
	};
}
