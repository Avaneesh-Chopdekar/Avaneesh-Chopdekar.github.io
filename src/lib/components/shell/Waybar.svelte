<script lang="ts">
	import { page } from '$app/state';
	import { onMount } from 'svelte';
	import { site, workspaces } from '#lib/config/site.js';

	let now = $state<Date | null>(null);

	onMount(() => {
		const update = () => {
			now = new Date();
		};
		update();
		const interval = setInterval(update, 1000);
		return () => clearInterval(interval);
	});

	const activeWorkspace = $derived(
		workspaces.find((workspace) =>
			workspace.href === '/'
				? page.url.pathname === '/'
				: page.url.pathname === workspace.href || page.url.pathname.startsWith(`${workspace.href}/`)
		)
	);

	const isActiveWorkspace = (id: string) => activeWorkspace?.id === id;

	const barTitle = $derived(
		!activeWorkspace || activeWorkspace.id === 'home' ? site.name : activeWorkspace.label
	);

	const timeLabel = $derived(
		now
			? now.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', hour12: false })
			: '--:--'
	);
</script>

<header
	class="sticky top-0 z-[var(--z-bar)] border-b border-border bg-bar/90 font-mono backdrop-blur"
>
	<div class="mx-auto flex h-12 w-full max-w-6xl items-center gap-2 px-3 sm:gap-4 sm:px-4">
		<nav aria-label="Workspaces" class="flex shrink-0 items-center gap-1">
			{#each workspaces as workspace (workspace.id)}
				<!-- eslint-disable svelte/no-navigation-without-resolve -- workspace routes are added in the next task -->
				<a
					href={workspace.href}
					aria-label={workspace.label}
					aria-current={isActiveWorkspace(workspace.id) ? 'page' : undefined}
					class="inline-flex h-11 min-w-11 items-center justify-center gap-2 rounded-md px-2 text-sm hover:bg-hover hover:text-foreground {isActiveWorkspace(
						workspace.id
					)
						? 'bg-accent font-semibold text-accent-foreground'
						: 'text-muted'}"
				>
					<span aria-hidden="true" class="tabular-nums">{workspace.shortcut}</span>
					<span aria-hidden="true" class="hidden md:inline">{workspace.label}</span>
				</a>
				<!-- eslint-enable svelte/no-navigation-without-resolve -->
			{/each}
		</nav>

		<p class="min-w-0 flex-1 truncate text-center text-sm text-muted" title={barTitle}>
			{barTitle}
		</p>

		<time
			class="w-[5ch] shrink-0 text-right text-sm text-accent tabular-nums"
			datetime={now?.toISOString()}
			title={now?.toLocaleString([], { dateStyle: 'full', timeStyle: 'medium' })}
		>
			{timeLabel}
		</time>
	</div>
</header>
