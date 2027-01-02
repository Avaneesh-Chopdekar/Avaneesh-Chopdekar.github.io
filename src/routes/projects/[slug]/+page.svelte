<script lang="ts">
	import { resolve } from '$app/paths';
	import Seo from '#lib/components/seo/Seo.svelte';
	import { formatContentDate } from '#lib/content/content.js';
	import ContentBody from '#lib/components/content/ContentBody.svelte';
	import ContentMedia from '#lib/components/content/ContentMedia.svelte';
	import TilingGrid from '#lib/components/shell/TilingGrid.svelte';
	import Window from '#lib/components/shell/Window.svelte';
	import type { PageData } from './$types';

	let { data }: { data: PageData } = $props();

	const project = $derived(data.project);
	const Content = $derived(project.component);

	const chipClass =
		'rounded-full border border-border bg-raised px-2 py-0.5 font-mono text-[11px] text-muted';
	const externalLinkClass = 'font-mono text-sm text-accent underline underline-offset-4';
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
	title="{project.title} — Projects — Avaneesh Chopdekar"
	description={project.summary}
	path="/projects/{project.slug}"
	type="article"
	publishedTime={project.date}
/>

<TilingGrid>
	<Window
		title={project.title}
		meta={formatContentDate(project.date)}
		id={`project-${project.slug}`}
		headingLevel={1}
		dataTileId={`project-${project.slug}`}
		draggable
	>
		<div class="detail-split">
			<div class="detail-media">
				<ContentMedia media={project.media} title={project.title} variant="detail" />
			</div>
			<div class="detail-content">
				<p class="text-lg">{project.summary}</p>

				{#if project.liveUrl || project.github}
					<!-- eslint-disable svelte/no-navigation-without-resolve -- validated frontmatter URLs, not app routes -->
					<div class="mt-4 flex flex-wrap gap-2">
						{#if project.liveUrl}
							<a
								href={project.liveUrl}
								target="_blank"
								rel="noreferrer noopener"
								class="inline-flex h-11 items-center gap-1.5 rounded-full bg-accent px-4 font-mono text-sm font-semibold text-accent-foreground transition-opacity hover:opacity-90"
							>
								Live site {@render externalIcon()}
								<span class="sr-only">(opens in new tab)</span>
							</a>
						{/if}
						{#if project.github}
							<a
								href={project.github}
								target="_blank"
								rel="noreferrer noopener"
								class="inline-flex h-11 items-center gap-1.5 rounded-full border border-border px-4 font-mono text-sm text-foreground hover:border-accent"
							>
								{@render githubIcon()} GitHub
								<span class="sr-only">(opens in new tab)</span>
							</a>
						{/if}
					</div>
					<!-- eslint-enable svelte/no-navigation-without-resolve -->
				{/if}

				<dl class="mt-4 grid gap-3 sm:grid-cols-[8rem_1fr]">
					<div class="flex gap-2 sm:contents">
						<dt class="font-mono text-xs text-muted uppercase">Date</dt>
						<dd>
							<time datetime={project.date}>{formatContentDate(project.date)}</time>
						</dd>
					</div>
					{#if project.role}
						<div class="flex gap-2 sm:contents">
							<dt class="font-mono text-xs text-muted uppercase">Role</dt>
							<dd>{project.role}</dd>
						</div>
					{/if}
					{#if project.stack.length > 0}
						<div class="flex gap-2 sm:contents">
							<dt class="font-mono text-xs text-muted uppercase">Technologies</dt>
							<dd>
								<ul aria-label="Technologies" class="flex flex-wrap gap-1.5">
									{#each project.stack as tech (tech)}
										<li class={chipClass}>{tech}</li>
									{/each}
								</ul>
							</dd>
						</div>
					{/if}
					{#if project.tags.length > 0}
						<div class="flex gap-2 sm:contents">
							<dt class="font-mono text-xs text-muted uppercase">Concepts</dt>
							<dd>
								<ul
									aria-label="Concepts"
									class="flex flex-wrap gap-x-2.5 gap-y-1 font-mono text-sm text-accent"
								>
									{#each project.tags as tag (tag)}
										<li>#{tag}</li>
									{/each}
								</ul>
							</dd>
						</div>
					{/if}
					{#if project.links.length > 0}
						<div class="flex gap-2 sm:contents">
							<dt class="font-mono text-xs text-muted uppercase">Links</dt>
							<dd>
								<!-- eslint-disable svelte/no-navigation-without-resolve -- validated frontmatter URLs, not app routes -->
								<ul class="flex flex-wrap gap-x-4 gap-y-1">
									{#each project.links as link (link.href)}
										<li>
											{#if link.href.startsWith('http')}
												<a
													href={link.href}
													target="_blank"
													rel="noreferrer noopener"
													class={externalLinkClass}
												>
													{link.label} <span aria-hidden="true">↗</span>
													<span class="sr-only">(opens in new tab)</span>
												</a>
											{:else}
												<a href={link.href} class={externalLinkClass}>{link.label}</a>
											{/if}
										</li>
									{/each}
								</ul>
								<!-- eslint-enable svelte/no-navigation-without-resolve -->
							</dd>
						</div>
					{/if}
				</dl>

				<div class="mt-6 border-t border-border pt-4">
					<ContentBody component={Content} />
				</div>

				<p class="mt-6">
					<a
						href={resolve('/projects')}
						class="inline-flex h-11 items-center font-mono text-sm text-accent underline underline-offset-4"
					>
						<span aria-hidden="true" class="mr-1">←</span> All projects
					</a>
				</p>
			</div>
		</div>
	</Window>
</TilingGrid>

<style>
	.detail-split {
		display: flex;
		flex-direction: column;
		gap: 1.5rem;
	}

	@media (min-width: 768px) {
		.detail-split {
			display: grid;
			grid-template-columns: repeat(2, minmax(0, 1fr));
			gap: 2rem;
			align-items: start;
		}

		.detail-media {
			position: sticky;
			top: 0;
		}
	}
</style>
