<script lang="ts">
	import type { Snippet } from 'svelte';
	import { TilingState } from '#lib/stores/tiling.svelte.js';

	type Props = {
		class?: string;
		/** Optional grid-area names assigned by visual slot rank (desktop only). */
		areas?: readonly string[];
		children: Snippet;
	};

	let { class: className = '', areas = [], children }: Props = $props();

	const tiling = new TilingState();
	let isDesktop = $state(false);

	// Default Hyprland-style slot areas by window count (desktop only).
	const defaultAreas: Record<number, string[]> = {
		1: ['all'],
		2: ['left', 'right'],
		3: ['slot0', 'slot1', 'slot2'],
		4: ['a', 'b', 'c', 'd']
	};
	const slotAreas = $derived(areas.length > 0 ? areas : (defaultAreas[tiling.order.length] ?? []));

	function attach(node: HTMLElement) {
		tiling.attach(node);
		const observer = new MutationObserver(() => tiling.sync());
		observer.observe(node, { childList: true, subtree: true });
		const media = window.matchMedia('(min-width: 768px)');
		isDesktop = media.matches;
		const onMediaChange = () => (isDesktop = media.matches);
		media.addEventListener('change', onMediaChange);
		return () => {
			observer.disconnect();
			media.removeEventListener('change', onMediaChange);
		};
	}

	$effect(() => {
		const order = tiling.order;
		const dragging = tiling.draggingTile;
		const offset = tiling.dragOffset;
		const active = tiling.activeTile;
		const desktop = isDesktop;
		const slots = slotAreas;

		for (const element of tiling.elements()) {
			const id = element.dataset.tileId;
			if (!id) continue;
			const rank = order.indexOf(id);
			element.style.order = String(Math.max(0, rank));
			element.style.gridArea = desktop ? (slots[rank] ?? '') : '';
			element.classList.toggle('tile-active', active === id);
			if (dragging === id) {
				element.style.transform = `translate(${offset.x}px, ${offset.y}px)`;
				element.style.opacity = '0.9';
				element.style.zIndex = '1';
			} else {
				element.style.transform = '';
				element.style.opacity = '';
				element.style.zIndex = '';
			}
		}
	});
</script>

<svelte:window
	onpointerdown={tiling.onPointerDown}
	onpointermove={tiling.onPointerMove}
	onpointerup={tiling.onPointerUp}
	onpointercancel={tiling.onPointerUp}
	onfocusin={tiling.onFocusIn}
	onkeydown={tiling.onKeyDown}
/>

<div class="tiling-grid {className}" data-tiles={tiling.order.length} {@attach attach}>
	{@render children()}
</div>

<style>
	:global(.tile-active) {
		border-color: var(--accent);
		box-shadow:
			inset 0 0 0 1px var(--accent),
			var(--window-shadow);
	}
</style>
