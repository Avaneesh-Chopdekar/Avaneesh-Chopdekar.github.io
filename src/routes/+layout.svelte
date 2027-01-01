<script lang="ts">
	import '../app.css';
	import favicon from '#lib/assets/favicon.svg';
	import { site } from '#lib/config/site.js';
	import type { LayoutProps } from './$types';

	let { children }: LayoutProps = $props();
</script>

<svelte:head>
	<title>{site.name} — {site.role}</title>
	<link rel="icon" href={favicon} />
</svelte:head>

{@render children()}
