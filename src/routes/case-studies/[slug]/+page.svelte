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

	const study = $derived(data.study);
	const Content = $derived(study.component);

	const chipClass =
		'rounded-full border border-border bg-raised px-2 py-0.5 font-mono text-[11px] text-muted';
	const externalLinkClass = 'font-mono text-sm text-accent underline underline-offset-4';
</script>

<Seo
	title="{study.title} — Case Studies — Avaneesh Chopdekar"
	description={study.summary}
	path="/case-studies/{study.slug}"
	type="article"
	publishedTime={study.date}
/>

<TilingGrid>
	<Window
		title={study.title}
		meta={formatContentDate(study.date)}
		id={`case-study-${study.slug}`}
		headingLevel={1}
		dataTileId={`case-study-${study.slug}`}
		draggable
	>
		<div class="detail-split">
			<div class="detail-media">
				<ContentMedia media={study.media} title={study.title} variant="detail" />
			</div>
			<div class="detail-content">
				<p class="text-lg">{study.summary}</p>

				<dl class="mt-4 grid gap-3 sm:grid-cols-[8rem_1fr]">
					<div class="flex gap-2 sm:contents">
						<dt class="font-mono text-xs text-muted uppercase">Date</dt>
						<dd>
							<time datetime={study.date}>{formatContentDate(study.date)}</time>
						</dd>
					</div>
					<div class="flex gap-2 sm:contents">
						<dt class="font-mono text-xs text-muted uppercase">Role</dt>
						<dd>{study.role}</dd>
					</div>
					{#if study.stack.length > 0}
						<div class="flex gap-2 sm:contents">
							<dt class="font-mono text-xs text-muted uppercase">Technologies</dt>
							<dd>
								<ul aria-label="Technologies" class="flex flex-wrap gap-1.5">
									{#each study.stack as tech (tech)}
										<li class={chipClass}>{tech}</li>
									{/each}
								</ul>
							</dd>
						</div>
					{/if}
					{#if study.links.length > 0}
						<div class="flex gap-2 sm:contents">
							<dt class="font-mono text-xs text-muted uppercase">Links</dt>
							<dd>
								<!-- eslint-disable svelte/no-navigation-without-resolve -- validated frontmatter URLs, not app routes -->
								<ul class="flex flex-wrap gap-x-4 gap-y-1">
									{#each study.links as link (link.href)}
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
						href={resolve('/case-studies')}
						class="inline-flex h-11 items-center font-mono text-sm text-accent underline underline-offset-4"
					>
						<span aria-hidden="true" class="mr-1">←</span> All case studies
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
