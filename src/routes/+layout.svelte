<script lang="ts">
	import '../app.css';
	import { afterNavigate, goto, onNavigate } from '$app/navigation';
	import { resolve } from '$app/paths';
	import { page } from '$app/state';
	import favicon from '#lib/assets/favicon.svg';
	import Dock from '#lib/components/shell/Dock.svelte';
	import Toasts from '#lib/components/shell/Toasts.svelte';
	import Waybar from '#lib/components/shell/Waybar.svelte';
	import Shortcuts from '#lib/components/shell/Shortcuts.svelte';
	import { getActiveWorkspace, site, workspaces } from '#lib/config/site.js';
	import { onMount } from 'svelte';
	import type { LayoutProps } from './$types';

	let { children }: LayoutProps = $props();

	let mainElement = $state<HTMLElement | null>(null);
	let isInitialNavigation = true;

	const personJsonLd = JSON.stringify({
		'@context': 'https://schema.org',
		'@type': 'Person',
		name: site.name,
		jobTitle: site.role,
		url: site.url,
		email: `mailto:${site.email}`,
		sameAs: [site.links.github, site.links.linkedin]
	}).replace(/</g, '\\u003c');

	type TransitionDirection = 'forward' | 'back' | 'fade';
	let transitionDirection = $state<TransitionDirection>('fade');

	function routePosition(pathname: string) {
		const active = getActiveWorkspace(pathname);
		return {
			index: active ? workspaces.findIndex((workspace) => workspace.id === active.id) : 0,
			depth: pathname.split('/').filter(Boolean).length
		};
	}

	onNavigate(({ from, to }) => {
		if (!from || !to) return;
		const before = routePosition(from.url.pathname);
		const after = routePosition(to.url.pathname);
		transitionDirection =
			after.index > before.index || (after.index === before.index && after.depth > before.depth)
				? 'forward'
				: after.index < before.index || (after.index === before.index && after.depth < before.depth)
					? 'back'
					: 'fade';
	});

	afterNavigate(() => {
		// Move focus to the main landmark after client-side route changes so
		// keyboard and screen-reader users start at the new page content.
		if (isInitialNavigation) {
			isInitialNavigation = false;
			return;
		}
		mainElement?.focus({ preventScroll: true });
	});

	onMount(() => {
		const onKeyDown = (event: KeyboardEvent) => {
			if (event.repeat || event.metaKey || event.ctrlKey || event.altKey || event.shiftKey) return;

			const target = event.target;
			if (
				target instanceof Element &&
				target.closest('input, textarea, select, [contenteditable]')
			) {
				return;
			}

			const workspace = workspaces.find((candidate) => candidate.shortcut === event.key);
			if (!workspace) return;
			if (getActiveWorkspace(page.url.pathname)?.id === workspace.id) return;

			event.preventDefault();
			void goto(resolve(workspace.href));
		};

		window.addEventListener('keydown', onKeyDown);
		return () => window.removeEventListener('keydown', onKeyDown);
	});
</script>

<svelte:head>
	<link rel="icon" href={favicon} />
	<svelte:element this={'script'} type="application/ld+json">{personJsonLd}</svelte:element>
</svelte:head>

<div class="flex min-h-dvh flex-col bg-bg text-foreground md:h-dvh md:overflow-hidden">
	<a
		href="#main-content"
		class="sr-only focus:not-sr-only focus:absolute focus:top-2 focus:left-2 focus:z-[var(--z-toast)] focus:rounded-md focus:bg-accent focus:px-4 focus:py-2 focus:font-mono focus:text-accent-foreground"
	>
		Skip to content
	</a>
	<Waybar />
	<main
		id="main-content"
		bind:this={mainElement}
		tabindex="-1"
		aria-label="Page content"
		class="w-full flex-1 px-3 pt-4 pb-24 sm:px-4 sm:pt-6 md:overflow-y-auto"
	>
		{#key page.url.pathname}
			<div class="route-transition md:h-full" data-direction={transitionDirection}>
				{@render children()}
			</div>
		{/key}
	</main>
	<Dock />
	<Shortcuts />
	<Toasts />
</div>

<style>
	.route-transition {
		--route-from: 12px;
		animation: route-in var(--motion-window) var(--ease-window);
	}

	.route-transition[data-direction='forward'] {
		--route-from: 24px;
	}

	.route-transition[data-direction='back'] {
		--route-from: -24px;
	}

	@keyframes route-in {
		from {
			opacity: 0;
			transform: translateX(var(--route-from));
		}

		to {
			opacity: 1;
			transform: translateX(0);
		}
	}

	@media (prefers-reduced-motion: reduce) {
		.route-transition {
			animation: none;
		}
	}
</style>
