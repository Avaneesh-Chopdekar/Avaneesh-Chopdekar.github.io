<script lang="ts">
	import { resolve } from '$app/paths';
	import { page } from '$app/state';
	import Seo from '#lib/components/seo/Seo.svelte';
	import TilingGrid from '#lib/components/shell/TilingGrid.svelte';
	import Window from '#lib/components/shell/Window.svelte';

	const notFound = $derived(page.status === 404);
</script>

<Seo
	title={notFound ? '404 — Page not found' : 'Something went wrong'}
	description="The requested page could not be found."
	noindex
/>

<TilingGrid>
	<Window
		title={`error ${page.status}`}
		meta="shell"
		id="error-main"
		headingLevel={1}
		dataTileId="error"
		draggable
	>
		<h2 class="mt-2 text-2xl font-semibold">
			{notFound ? '404 — page not found' : 'Something went wrong'}
		</h2>
		<p class="mt-2">
			{#if notFound}
				The page you opened does not exist or may have moved.
			{:else}
				An unexpected error occurred. Please try again.
			{/if}
		</p>
		<p class="mt-5">
			<a
				href={resolve('/')}
				class="inline-flex h-11 items-center rounded-full bg-accent px-4 font-mono text-sm font-semibold text-accent-foreground"
			>
				<span aria-hidden="true" class="mr-1">←</span> Return home
			</a>
		</p>
	</Window>
</TilingGrid>
