<script lang="ts">
	import Seo from '#lib/components/seo/Seo.svelte';
	import TilingGrid from '#lib/components/shell/TilingGrid.svelte';
	import Window from '#lib/components/shell/Window.svelte';
	import Terminal from '#lib/components/home/Terminal.svelte';
	import ProjectsCarousel from '#lib/components/home/ProjectsCarousel.svelte';
	import CaseStudiesCarousel from '#lib/components/home/CaseStudiesCarousel.svelte';
	import { listCaseStudies, listProjects } from '#lib/content/content.js';
	import { site, socialLinks } from '#lib/config/site.js';

	const projects = listProjects();
	const caseStudies = listCaseStudies();

	const linkButton =
		'inline-flex h-11 items-center rounded-full border border-border bg-raised px-3 font-mono text-xs text-foreground hover:border-accent hover:text-accent';
</script>

<Seo
	title="{site.name} — {site.role}"
	description="Portfolio of Avaneesh Chopdekar, a full-stack developer building fast, accessible web and mobile experiences. Explore projects, case studies, and contact details."
	path="/"
/>

<h1 class="sr-only">Home — {site.name}</h1>

<TilingGrid class="workspace" areas={['slot0', 'slot1', 'slot2']}>
	<Window title="intro" meta="workspace 1" id="home-intro" dataTileId="intro" draggable>
		<p>{site.name} — {site.role}.</p>
		<p>
			TODO: Add a short intro about {site.name} here — where you're based, what you enjoy building, and
			what you're looking for.
		</p>
		<footer class="mt-4 flex flex-wrap gap-2 border-t border-border pt-3">
			<a href="mailto:{site.email}" title={site.email} class={linkButton}>Email</a>
			{#each socialLinks as link (link.id)}
				<!-- eslint-disable svelte/no-navigation-without-resolve -- external profile URL, not an app route -->
				<a
					href={link.href}
					target="_blank"
					rel="noreferrer noopener"
					aria-label={`${link.label} (opens in new tab)`}
					class={linkButton}
				>
					{link.label}
				</a>
				<!-- eslint-enable svelte/no-navigation-without-resolve -->
			{/each}
		</footer>
	</Window>
	<Window title="work" meta="workspace 2" id="home-work" dataTileId="work" draggable>
		<section aria-labelledby="home-work-projects">
			<h3 id="home-work-projects" class="font-mono text-xs text-muted uppercase">
				Projects ({projects.length})
			</h3>
			<ProjectsCarousel {projects} />
		</section>
		<section aria-labelledby="home-work-cases" class="mt-4 border-t border-border pt-4">
			<h3 id="home-work-cases" class="font-mono text-xs text-muted uppercase">
				Case studies ({caseStudies.length})
			</h3>
			<CaseStudiesCarousel {caseStudies} />
		</section>
	</Window>
	<Window
		title="terminal"
		meta="workspace 3"
		id="home-terminal"
		dataTileId="terminal"
		draggable
		flush
	>
		<Terminal {projects} {caseStudies} />
	</Window>
</TilingGrid>

<style>
	:global(.workspace) {
		display: grid;
		gap: var(--window-gap);
		height: 100%;
	}

	@media (min-width: 768px) {
		:global(.workspace) {
			grid-template-columns: repeat(2, minmax(0, 1fr));
			grid-template-rows: auto minmax(0, 1fr);
			grid-template-areas:
				'slot0 slot2'
				'slot1 slot2';
		}
	}
</style>
