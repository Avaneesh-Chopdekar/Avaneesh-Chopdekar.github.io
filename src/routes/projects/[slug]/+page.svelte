<script lang="ts">
	import { resolve } from '$app/paths';
	import { formatContentDate } from '#lib/content/content.js';
	import Window from '#lib/components/shell/Window.svelte';
	import type { PageData } from './$types';

	let { data }: { data: PageData } = $props();

	const project = $derived(data.project);
	const Content = $derived(project.component);

	const chipClass =
		'rounded-full border border-border px-2 py-0.5 font-mono text-[11px] text-muted';
	const externalLinkClass = 'font-mono text-sm text-accent underline underline-offset-4';
</script>

<div class="grid gap-[var(--window-gap)]">
	<Window
		title={project.title}
		meta={formatContentDate(project.date)}
		id={`project-${project.slug}`}
		headingLevel={1}
	>
		<p class="text-lg">{project.summary}</p>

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
					<dt class="font-mono text-xs text-muted uppercase">Stack</dt>
					<dd>
						<ul aria-label="Stack" class="flex flex-wrap gap-1.5">
							{#each project.stack as tech (tech)}
								<li class={chipClass}>{tech}</li>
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

		<div class="content-body mt-6 border-t border-border pt-4">
			<Content />
		</div>

		<p class="mt-6">
			<a
				href={resolve('/projects')}
				class="inline-flex h-11 items-center font-mono text-sm text-accent underline underline-offset-4"
			>
				<span aria-hidden="true" class="mr-1">←</span> All projects
			</a>
		</p>
	</Window>
</div>

<style>
	.content-body :global(h2),
	.content-body :global(h3) {
		margin-block: 1.25rem 0.5rem;
	}

	.content-body :global(p),
	.content-body :global(ul),
	.content-body :global(ol) {
		margin-block: 0.5rem;
	}

	.content-body :global(ul) {
		padding-left: 1.25rem;
		list-style: disc;
	}

	.content-body :global(a) {
		color: var(--accent);
		text-underline-offset: 4px;
	}

	.content-body :global(code) {
		padding: 0.1rem 0.3rem;
		border-radius: 0.25rem;
		background: var(--bg-raised);
		font-family: var(--font-display);
		font-size: 0.875em;
	}

	.content-body :global(pre) {
		overflow-x: auto;
		padding: 0.75rem;
		border-radius: var(--window-radius);
		background: var(--bg-bar);
	}

	.content-body :global(pre code) {
		padding: 0;
		background: transparent;
	}
</style>
