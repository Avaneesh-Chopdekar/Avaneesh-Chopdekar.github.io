<script lang="ts">
	import Lockscreen from '#lib/components/shell/Lockscreen.svelte';
	import Window from '#lib/components/shell/Window.svelte';
</script>

<Lockscreen />

<div class="grid gap-[var(--window-gap)]">
	<Window title="welcome" meta="workspace 1" id="home-main">
		<h1>Welcome to SvelteKit</h1>
		<p>
			Visit <a href="https://svelte.dev/docs/kit">svelte.dev/docs/kit</a> to read the documentation
		</p>
	</Window>
</div>
