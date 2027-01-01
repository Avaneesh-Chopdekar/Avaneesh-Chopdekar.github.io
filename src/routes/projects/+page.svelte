<script lang="ts">
	import { resolve } from '$app/paths';
	import { formatContentDate } from '#lib/content/content.js';
	import Window from '#lib/components/shell/Window.svelte';
	import type { PageData } from './$types';

	let { data }: { data: PageData } = $props();

	const chipClass =
		'rounded-full border border-border px-2 py-0.5 font-mono text-[11px] text-muted';
</script>

<h1 class="sr-only">Projects</h1>

{#if data.projects.length === 0}
	<div class="grid gap-[var(--window-gap)]">
		<Window title="projects" meta="workspace 2" id="projects-main" headingLevel={1}>
			<h2>Nothing here yet</h2>
			<p>TODO: featured projects land here.</p>
		</Window>
	</div>
{:else}
	<div class="grid gap-[var(--window-gap)] md:grid-cols-2">
		{#each data.projects as project (project.slug)}
			<Window
				title={project.title}
				meta={formatContentDate(project.date)}
				id={`project-${project.slug}`}
			>
				<article class="flex h-full flex-col gap-3">
					<p>{project.summary}</p>
					{#if project.stack.length > 0}
						<ul aria-label="Stack" class="flex flex-wrap gap-1.5">
							{#each project.stack as tech (tech)}
								<li class={chipClass}>{tech}</li>
							{/each}
						</ul>
					{/if}
					<p class="mt-auto flex items-center justify-between gap-3 pt-1">
						<time class="font-mono text-xs text-muted" datetime={project.date}>
							{formatContentDate(project.date)}
						</time>
						<a
							href={resolve('/projects/[slug]', { slug: project.slug })}
							class="inline-flex h-11 items-center font-mono text-sm text-accent underline underline-offset-4"
						>
							Open project <span aria-hidden="true" class="ml-1">→</span>
						</a>
					</p>
				</article>
			</Window>
		{/each}
	</div>
{/if}
