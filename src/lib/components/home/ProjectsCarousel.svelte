<script lang="ts">
	import { resolve } from '$app/paths';
	import useEmblaCarousel from 'embla-carousel-svelte';
	import type { ProjectEntry } from '#lib/content/content.js';

	type Props = {
		projects: ProjectEntry[];
	};

	let { projects }: Props = $props();

	// Wrap the Embla action as a Svelte 5 attachment ({@attach}) and clean up
	// the carousel instance when the element is removed.
	function attachEmbla(node: HTMLElement) {
		const action = useEmblaCarousel(node);
		return () => action.destroy?.();
	}
</script>

{#if projects.length > 0}
	<div class="embla">
		<div class="embla__viewport" {@attach attachEmbla}>
			<div class="embla__container">
				{#each projects as project (project.slug)}
					<div class="embla__slide flex flex-col gap-2 py-1">
						<p class="font-semibold">{project.title}</p>
						<p class="text-sm text-muted">{project.summary}</p>
						<a
							href={resolve('/projects/[slug]', { slug: project.slug })}
							class="font-mono text-sm text-accent underline underline-offset-4"
						>
							Open project
						</a>
					</div>
				{/each}
			</div>
		</div>
	</div>
{:else}
	<p>TODO: no projects to show.</p>
{/if}

<style>
	.embla__viewport {
		overflow: hidden;
	}

	.embla__container {
		display: flex;
		touch-action: pan-y pinch-zoom;
	}

	.embla__slide {
		flex: 0 0 100%;
		min-width: 0;
	}
</style>
