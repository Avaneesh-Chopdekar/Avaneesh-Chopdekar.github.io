<script lang="ts">
	import { resolve } from '$app/paths';
	import Seo from '#lib/components/seo/Seo.svelte';
	import { formatContentDate } from '#lib/content/content.js';
	import ContentMedia from '#lib/components/content/ContentMedia.svelte';
	import TilingGrid from '#lib/components/shell/TilingGrid.svelte';
	import Window from '#lib/components/shell/Window.svelte';
	import type { PageData } from './$types';

	let { data }: { data: PageData } = $props();

	const chipClass =
		'rounded-full border border-border bg-raised px-2 py-0.5 font-mono text-[11px] text-muted';
</script>

{#snippet githubIcon()}
	<svg
		viewBox="0 0 24 24"
		fill="none"
		stroke="currentColor"
		stroke-width="2"
		stroke-linecap="round"
		stroke-linejoin="round"
		class="h-4 w-4 shrink-0"
		aria-hidden="true"
	>
		<path
			d="M15 22v-4a4.8 4.8 0 0 0-1-3.5c3 0 6-2 6-5.5.08-1.25-.27-2.48-1-3.5.28-1.15.28-2.35 0-3.5 0 0-1 0-3 1.5-2.64-.5-5.36-.5-8 0C6 2 5 2 5 2c-.3 1.15-.3 2.35 0 3.5A5.403 5.403 0 0 0 4 9c0 3.5 3 5.5 6 5.5-.39.49-.68 1.05-.85 1.65-.17.6-.22 1.23-.15 1.85v4"
		/>
		<path d="M9 18c-4.51 2-5-2-7-2" />
	</svg>
{/snippet}

{#snippet externalIcon()}
	<svg
		viewBox="0 0 24 24"
		fill="none"
		stroke="currentColor"
		stroke-width="2"
		stroke-linecap="round"
		stroke-linejoin="round"
		class="h-4 w-4 shrink-0"
		aria-hidden="true"
	>
		<path d="M15 3h6v6" />
		<path d="M10 14L21 3" />
		<path d="M18 13v6a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h6" />
	</svg>
{/snippet}

<Seo
	title="Projects — Avaneesh Chopdekar"
	description="Projects by Avaneesh Chopdekar: selected web and app work with live links, source code, technologies, and concepts."
	path="/projects"
/>

<h1 class="sr-only">Projects</h1>

{#if data.projects.length === 0}
	<TilingGrid>
		<Window
			title="projects"
			meta="workspace 2"
			id="projects-main"
			dataTileId="projects-main"
			draggable
		>
			<h2>Nothing here yet</h2>
			<p>TODO: featured projects land here.</p>
		</Window>
	</TilingGrid>
{:else}
	<TilingGrid>
		{#each data.projects as project, index (project.slug)}
			<Window
				title={project.title}
				meta={formatContentDate(project.date)}
				id={`project-${project.slug}`}
				dataTileId={`project-${project.slug}`}
				draggable
				style={`--window-delay: ${Math.min(index, 6) * 50}ms`}
			>
				<article
					class="group flex h-full flex-col gap-3 md:grid md:grid-cols-2 md:items-center md:gap-6"
				>
					<div class="min-w-0">
						<ContentMedia media={project.media} title={project.title} variant="list" />
					</div>

					<div class="flex min-w-0 flex-col gap-3">
						<p>{project.summary}</p>

						{#if project.stack.length > 0}
							<ul aria-label="Technologies" class="flex flex-wrap gap-1.5">
								{#each project.stack as tech (tech)}
									<li class={chipClass}>{tech}</li>
								{/each}
							</ul>
						{/if}

						{#if project.tags.length > 0}
							<ul
								aria-label="Concepts"
								class="flex flex-wrap gap-x-2.5 gap-y-1 font-mono text-xs text-accent"
							>
								{#each project.tags as tag (tag)}
									<li>#{tag}</li>
								{/each}
							</ul>
						{/if}

						<footer
							class="mt-auto flex flex-wrap items-center gap-x-3 gap-y-1 border-t border-border pt-3"
						>
							<time class="font-mono text-xs text-muted" datetime={project.date}>
								{formatContentDate(project.date)}
							</time>
							<!-- eslint-disable svelte/no-navigation-without-resolve -- validated frontmatter URLs, not app routes -->
							<span class="ml-auto flex items-center gap-1">
								{#if project.github}
									<a
										href={project.github}
										aria-label={`${project.title} on GitHub (opens in new tab)`}
										target="_blank"
										rel="noreferrer noopener"
										class="inline-flex h-11 items-center gap-1.5 rounded-full px-2 font-mono text-sm text-muted hover:text-foreground"
									>
										{@render githubIcon()}
										<span aria-hidden="true" class="hidden min-[420px]:inline">GitHub</span>
									</a>
								{/if}
								{#if project.liveUrl}
									<a
										href={project.liveUrl}
										aria-label={`${project.title} live site (opens in new tab)`}
										target="_blank"
										rel="noreferrer noopener"
										class="inline-flex h-11 items-center gap-1.5 rounded-full px-2 font-mono text-sm text-accent hover:text-foreground"
									>
										{@render externalIcon()}
										<span aria-hidden="true" class="hidden min-[420px]:inline">Live</span>
									</a>
								{/if}
								<a
									href={resolve('/projects/[slug]', { slug: project.slug })}
									class="inline-flex h-11 items-center rounded-full px-2 font-mono text-sm text-accent underline underline-offset-4"
								>
									Open project <span aria-hidden="true" class="ml-1">→</span>
								</a>
							</span>
							<!-- eslint-enable svelte/no-navigation-without-resolve -->
						</footer>
					</div>
				</article>
			</Window>
		{/each}
	</TilingGrid>
{/if}
