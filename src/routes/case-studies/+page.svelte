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

<Seo
	title="Case Studies — Avaneesh Chopdekar"
	description="Case studies by Avaneesh Chopdekar covering problem, constraints, options, decision, what broke, and result."
	path="/case-studies"
/>

<h1 class="sr-only">Case Studies</h1>

{#if data.caseStudies.length === 0}
	<TilingGrid>
		<Window
			title="case-studies"
			meta="workspace 3"
			id="case-studies-main"
			dataTileId="case-studies-main"
			draggable
		>
			<h2>Nothing here yet</h2>
			<p>TODO: case studies land here.</p>
		</Window>
	</TilingGrid>
{:else}
	<TilingGrid>
		{#each data.caseStudies as study, index (study.slug)}
			<Window
				title={study.title}
				meta={formatContentDate(study.date)}
				id={`case-study-${study.slug}`}
				dataTileId={`case-study-${study.slug}`}
				draggable
				style={`--window-delay: ${Math.min(index, 6) * 50}ms`}
			>
				<article
					class="group flex h-full flex-col gap-3 md:grid md:grid-cols-2 md:items-center md:gap-6"
				>
					<div class="min-w-0">
						<ContentMedia media={study.media} title={study.title} variant="list" />
					</div>

					<div class="flex min-w-0 flex-col gap-3">
						<p>{study.summary}</p>
						<p class="font-mono text-xs text-muted">
							<span class="uppercase">Role</span> — {study.role}
						</p>
						{#if study.stack.length > 0}
							<ul aria-label="Technologies" class="flex flex-wrap gap-1.5">
								{#each study.stack as tech (tech)}
									<li class={chipClass}>{tech}</li>
								{/each}
							</ul>
						{/if}
						<footer class="mt-auto flex flex-wrap items-center gap-x-3 border-t border-border pt-3">
							<time class="font-mono text-xs text-muted" datetime={study.date}>
								{formatContentDate(study.date)}
							</time>
							<a
								href={resolve('/case-studies/[slug]', { slug: study.slug })}
								class="ml-auto inline-flex h-11 items-center rounded-full px-2 font-mono text-sm text-accent underline underline-offset-4"
							>
								Open case study <span aria-hidden="true" class="ml-1">→</span>
							</a>
						</footer>
					</div>
				</article>
			</Window>
		{/each}
	</TilingGrid>
{/if}
