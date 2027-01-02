<script lang="ts">
	import Seo from '#lib/components/seo/Seo.svelte';
	import Window from '#lib/components/shell/Window.svelte';
	import Terminal from '#lib/components/home/Terminal.svelte';
	import ProjectsCarousel from '#lib/components/home/ProjectsCarousel.svelte';
	import CaseStudiesCarousel from '#lib/components/home/CaseStudiesCarousel.svelte';
	import { listCaseStudies, listProjects } from '#lib/content/content.js';
	import { site, socialLinks } from '#lib/config/site.js';
	import { shortcuts } from '#lib/stores/shortcuts.svelte.js';

	type TileId = 'intro' | 'work' | 'terminal';
	type Direction = 'left' | 'right' | 'up' | 'down';

	const projects = listProjects();
	const caseStudies = listCaseStudies();

	// Tile order determines the grid slots; swapping two entries swaps their
	// positions just like moving a window in a Hyprland tiling layout.
	const tiles = $state<TileId[]>(['intro', 'work', 'terminal']);
	const placement = [
		'md:col-start-1 md:row-start-1',
		'md:col-start-1 md:row-start-2',
		'md:col-start-2 md:row-start-1 md:row-span-2'
	];
	const titles: Record<TileId, string> = { intro: 'intro', work: 'work', terminal: 'terminal' };
	const DRAG_THRESHOLD = 40;

	let gridElement = $state<HTMLElement | null>(null);
	let activeTile = $state<TileId>('terminal');
	let draggingTile = $state<TileId | null>(null);
	let dragOffset = $state({ x: 0, y: 0 });
	let dragStart = { x: 0, y: 0 };

	function directionFromDelta(dx: number, dy: number): Direction | null {
		if (Math.max(Math.abs(dx), Math.abs(dy)) < DRAG_THRESHOLD) return null;
		if (Math.abs(dx) >= Math.abs(dy)) return dx > 0 ? 'right' : 'left';
		return dy > 0 ? 'down' : 'up';
	}

	function findNeighbor(id: TileId, direction: Direction): TileId | null {
		if (!gridElement) return null;
		const source = gridElement.querySelector<HTMLElement>(`[data-tile-id="${id}"]`);
		if (!source) return null;
		const from = source.getBoundingClientRect();
		const ac = { x: from.left + from.width / 2, y: from.top + from.height / 2 };
		let best: { id: TileId; distance: number } | null = null;

		for (const element of gridElement.querySelectorAll<HTMLElement>('[data-tile-id]')) {
			const candidate = element.dataset.tileId as TileId | undefined;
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

	function swapTiles(id: TileId, direction: Direction) {
		const neighbor = findNeighbor(id, direction);
		if (!neighbor) return;
		const from = tiles.indexOf(id);
		const to = tiles.indexOf(neighbor);
		if (from < 0 || to < 0) return;
		[tiles[from], tiles[to]] = [tiles[to], tiles[from]];
		activeTile = id;
	}

	function onPointerDown(event: PointerEvent) {
		if (event.button !== 0 || draggingTile || shortcuts.open) return;
		const target = event.target as Element | null;
		if (!target?.closest('[data-drag-handle]')) return;
		const tile = target.closest('[data-tile-id]')?.getAttribute('data-tile-id') as TileId | null;
		if (!tile) return;
		draggingTile = tile;
		activeTile = tile;
		dragStart = { x: event.clientX, y: event.clientY };
		dragOffset = { x: 0, y: 0 };
	}

	function onPointerMove(event: PointerEvent) {
		if (!draggingTile) return;
		dragOffset = { x: event.clientX - dragStart.x, y: event.clientY - dragStart.y };
	}

	function onPointerUp(event: PointerEvent) {
		if (!draggingTile) return;
		const id = draggingTile;
		const direction = directionFromDelta(event.clientX - dragStart.x, event.clientY - dragStart.y);
		draggingTile = null;
		dragOffset = { x: 0, y: 0 };
		if (direction) swapTiles(id, direction);
	}

	function onFocusIn(event: FocusEvent) {
		const target = event.target as Element | null;
		const tile = target?.closest('[data-tile-id]')?.getAttribute('data-tile-id') as TileId | null;
		if (tile) activeTile = tile;
	}

	function onKeyDown(event: KeyboardEvent) {
		if (shortcuts.open) return;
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
		if (!direction) return;
		event.preventDefault();
		swapTiles(activeTile, direction);
	}
</script>

<svelte:window
	onpointerdown={onPointerDown}
	onpointermove={onPointerMove}
	onpointerup={onPointerUp}
	onpointercancel={onPointerUp}
	onfocusin={onFocusIn}
	onkeydown={onKeyDown}
/>

<Seo
	title="{site.name} — {site.role}"
	description="Portfolio of Avaneesh Chopdekar, a full-stack developer building fast, accessible web and mobile experiences. Explore projects, case studies, and contact details."
	path="/"
/>

<h1 class="sr-only">Home — {site.name}</h1>

<div
	bind:this={gridElement}
	class="grid h-full gap-[var(--window-gap)] md:grid-cols-2 md:grid-rows-[auto_minmax(0,1fr)]"
>
	{#each tiles as tile, index (tile)}
		<Window
			title={titles[tile]}
			meta="workspace {index + 1}"
			id="home-{tile}"
			dataTileId={tile}
			draggable
			flush={tile === 'terminal'}
			class="{placement[index]} {activeTile === tile ? 'tile-active' : ''}"
			style={draggingTile === tile
				? `transform: translate(${dragOffset.x}px, ${dragOffset.y}px); opacity: 0.9; z-index: 1;`
				: ''}
		>
			{#if tile === 'intro'}
				<p>{site.name} — {site.role}.</p>
				<p>
					TODO: Add a short intro about {site.name} here — where you're based, what you enjoy building,
					and what you're looking for.
				</p>
				<footer class="mt-4 flex flex-wrap gap-x-4 gap-y-1 border-t border-border pt-3">
					<a
						href="mailto:{site.email}"
						class="font-mono text-sm text-accent underline underline-offset-4"
					>
						{site.email}
					</a>
					{#each socialLinks as link (link.id)}
						<!-- eslint-disable svelte/no-navigation-without-resolve -- external profile URL, not an app route -->
						<a
							href={link.href}
							target="_blank"
							rel="noreferrer noopener"
							aria-label={`${link.label} (opens in new tab)`}
						>
							{link.label}
						</a>
						<!-- eslint-enable svelte/no-navigation-without-resolve -->
					{/each}
				</footer>
			{:else if tile === 'work'}
				<section aria-labelledby="home-work-projects">
					<h3 id="home-work-projects" class="font-mono text-xs text-muted uppercase">
						Projects ({projects.length})
					</h3>
					<ProjectsCarousel {projects} />
				</section>
				<section aria-labelledby="home-work-cases" class="mt-4 border-t border-border pt-4">
					<h3 id="home-work-cases" class="font-mono text-xs text-muted uppercase">
						Case studies ({caseStudies.length})
					</h3>
					<CaseStudiesCarousel {caseStudies} />
				</section>
			{:else}
				<Terminal {projects} {caseStudies} />
			{/if}
		</Window>
	{/each}
</div>

<style>
	:global(.tile-active) {
		border-color: var(--accent);
	}
</style>
