<script lang="ts">
	import Seo from '#lib/components/seo/Seo.svelte';
	import Window from '#lib/components/shell/Window.svelte';
	import { site } from '#lib/config/site.js';
</script>

<Seo
	title="{site.name} — {site.role}"
	description="Portfolio of Avaneesh Chopdekar, a full-stack developer building fast, accessible web and mobile experiences. Explore projects, case studies, and contact details."
	path="/"
/>

<h1 class="sr-only">Home — {site.name}</h1>

<div class="grid gap-[var(--window-gap)]">
	<Window title="welcome" meta="workspace 1" id="home-main">
		<h2>Welcome to SvelteKit</h2>
		<p>
			Visit <a href="https://svelte.dev/docs/kit">svelte.dev/docs/kit</a> to read the documentation
		</p>
	</Window>
</div>
