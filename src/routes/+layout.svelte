<script lang="ts">
	import '../app.css';
	import favicon from '#lib/assets/favicon.svg';
	import Dock from '#lib/components/shell/Dock.svelte';
	import Waybar from '#lib/components/shell/Waybar.svelte';
	import { site } from '#lib/config/site.js';
	import type { LayoutProps } from './$types';

	let { children }: LayoutProps = $props();
</script>

<svelte:head>
	<title>{site.name} — {site.role}</title>
	<link rel="icon" href={favicon} />
</svelte:head>

<div class="flex min-h-dvh flex-col bg-bg text-foreground">
	<a
		href="#main-content"
		class="sr-only focus:not-sr-only focus:absolute focus:top-2 focus:left-2 focus:z-[var(--z-toast)] focus:rounded-md focus:bg-accent focus:px-4 focus:py-2 focus:font-mono focus:text-accent-foreground"
	>
		Skip to content
	</a>
	<Waybar />
	<main
		id="main-content"
		tabindex="-1"
		class="mx-auto w-full max-w-6xl flex-1 px-3 pt-4 pb-24 sm:px-4 sm:pt-6"
	>
		{@render children()}
	</main>
	<Dock />
</div>
