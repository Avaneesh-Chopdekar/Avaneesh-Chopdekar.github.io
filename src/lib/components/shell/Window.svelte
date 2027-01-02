<script lang="ts">
	import type { Snippet } from 'svelte';

	type Props = {
		title: string;
		meta?: string;
		id?: string;
		class?: string;
		style?: string;
		headingLevel?: 1 | 2;
		/** Remove body padding so a child can fill the entire window. */
		flush?: boolean;
		/** Mark the title bar as a drag-to-swap handle. */
		draggable?: boolean;
		/** Identifier used by the tiling workspace for drag/keyboard swaps. */
		dataTileId?: string;
		children: Snippet;
	};

	let {
		title,
		meta,
		id,
		class: className = '',
		style: styleProp = '',
		headingLevel = 2,
		flush = false,
		draggable = false,
		dataTileId,
		children
	}: Props = $props();

	const headingId = $derived(id ? `${id}-title` : undefined);
	const headingTag = $derived(headingLevel === 1 ? 'h1' : 'h2');
</script>

<section
	class="window {className}"
	style={styleProp}
	aria-labelledby={headingId}
	data-tile-id={dataTileId}
>
	<header
		class="window__bar {draggable ? 'window__bar--drag' : ''}"
		data-drag-handle={draggable ? '' : undefined}
		title={draggable ? 'Drag to swap with another window' : undefined}
	>
		<span class="window__mark" aria-hidden="true"></span>
		<svelte:element this={headingTag} id={headingId} class="window__title">{title}</svelte:element>
		{#if meta}
			<span class="window__meta" aria-hidden="true">{meta}</span>
		{/if}
	</header>
	<div class="window__body {flush ? 'window__body--flush' : ''}">
		{@render children()}
	</div>
</section>

<style>
	.window {
		display: flex;
		flex-direction: column;
		min-width: 0;
		overflow: hidden;
		border: 2px solid color-mix(in srgb, var(--border-strong) 80%, transparent);
		border-radius: var(--window-radius);
		background: color-mix(in srgb, var(--bg-window) 68%, transparent);
		box-shadow: var(--window-shadow);
		backdrop-filter: blur(18px) saturate(1.15);
		-webkit-backdrop-filter: blur(18px) saturate(1.15);
		animation: window-in var(--motion-window) var(--ease-window);
		animation-delay: var(--window-delay, 0ms);
		animation-fill-mode: backwards;
	}

	.window:hover,
	.window:focus-within {
		border-color: var(--accent);
		box-shadow:
			inset 0 0 0 1px var(--accent),
			var(--window-shadow);
	}

	@keyframes window-in {
		from {
			opacity: 0;
			transform: translateY(6px) scale(0.99);
		}

		to {
			opacity: 1;
			transform: none;
		}
	}

	.window__bar {
		display: flex;
		align-items: center;
		gap: 0.5rem;
		padding: 0.5rem 0.75rem;
		border-bottom: 1px solid color-mix(in srgb, var(--border) 80%, transparent);
		background: color-mix(in srgb, var(--bg-bar) 55%, transparent);
		font-family: var(--font-display);
	}

	@media (min-width: 768px) {
		.window__bar--drag {
			cursor: grab;
			touch-action: none;
			user-select: none;
		}

		.window__bar--drag:active {
			cursor: grabbing;
		}
	}

	.window__mark {
		width: 0.5rem;
		height: 0.5rem;
		flex: none;
		background: var(--accent);
	}

	.window__title {
		min-width: 0;
		margin: 0;
		overflow: hidden;
		font-size: 0.875rem;
		font-weight: 600;
		letter-spacing: 0.02em;
		color: var(--text-secondary);
		text-overflow: ellipsis;
		white-space: nowrap;
	}

	.window__meta {
		margin-left: auto;
		flex: none;
		font-size: 0.75rem;
		color: var(--text-secondary);
	}

	.window__body {
		flex: 1;
		min-width: 0;
		min-height: 0;
		padding: 1rem;
		overflow-wrap: anywhere;
		overflow-y: auto;
	}

	.window__body--flush {
		padding: 0;
		overflow: hidden;
	}

	@media (prefers-reduced-motion: reduce) {
		.window {
			animation: none;
		}
	}
</style>
