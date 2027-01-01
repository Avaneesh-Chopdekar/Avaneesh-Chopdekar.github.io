<script lang="ts">
	import type { Component } from 'svelte';

	type Props = {
		component: Component;
	};

	let { component: Content }: Props = $props();
</script>

<div class="content-body">
	<Content />
</div>

<style>
	.content-body :global(h2),
	.content-body :global(h3) {
		margin-block: 1.25rem 0.5rem;
	}

	.content-body :global(p),
	.content-body :global(ul),
	.content-body :global(ol) {
		margin-block: 0.5rem;
	}

	.content-body :global(ul) {
		padding-left: 1.25rem;
		list-style: disc;
	}

	.content-body :global(a) {
		color: var(--accent);
		text-underline-offset: 4px;
	}

	.content-body :global(code) {
		padding: 0.1rem 0.3rem;
		border-radius: 0.25rem;
		background: var(--bg-raised);
		font-family: var(--font-display);
		font-size: 0.875em;
	}

	.content-body :global(pre) {
		overflow-x: auto;
		padding: 0.75rem;
		border-radius: var(--window-radius);
		background: var(--bg-bar);
	}

	.content-body :global(pre code) {
		padding: 0;
		background: transparent;
	}

	.content-body :global(img) {
		max-width: 100%;
		height: auto;
		border: 1px solid var(--border);
		border-radius: calc(var(--window-radius) - 4px);
	}
</style>
