<script lang="ts">
	import { page } from '$app/state';
	import { onMount } from 'svelte';
	import { getActiveWorkspace, site, socialLinks, workspaces } from '#lib/config/site.js';
	import { toasts } from '#lib/stores/toasts.svelte.js';
	import { copyText } from '#lib/utils/clipboard.js';

	// Icons adapted from Lucide (ISC License), inlined to avoid an icon dependency.
	const itemClass =
		'inline-flex h-11 min-w-11 items-center justify-center gap-2 rounded-full px-3 font-mono text-sm text-muted hover:bg-hover hover:text-foreground';
	const menuItemClass =
		'flex h-11 w-full items-center gap-2 rounded-xl px-3 font-mono text-sm text-foreground hover:bg-hover';

	let menuOpen = $state(false);
	let menuButtonElement = $state<HTMLButtonElement | null>(null);
	let menuElement = $state<HTMLElement | null>(null);

	// Close the disclosure after navigation (the Dock persists across routes).
	$effect(() => {
		const { pathname } = page.url;
		if (pathname) menuOpen = false;
	});

	// Move focus into the disclosure when it opens.
	$effect(() => {
		if (menuOpen) {
			menuElement?.querySelector<HTMLElement>('a, button')?.focus();
		}
	});

	async function copyEmail() {
		const succeeded = await copyText(site.email);
		if (!succeeded) return;
		menuOpen = false;
		toasts.push('Email address copied to clipboard', 'success');
	}

	function notifyResumeDownload() {
		toasts.push('Resume download started', 'info');
	}

	onMount(() => {
		const closeMenuOnOutsidePointer = (event: PointerEvent) => {
			if (!menuOpen) return;
			const target = event.target as Element | null;
			if (!target?.closest?.('[data-dock-mobile]')) menuOpen = false;
		};
		const closeMenuOnEscape = (event: KeyboardEvent) => {
			if (event.key === 'Escape' && menuOpen) {
				menuOpen = false;
				menuButtonElement?.focus();
			}
		};
		window.addEventListener('pointerdown', closeMenuOnOutsidePointer);
		window.addEventListener('keydown', closeMenuOnEscape);
		return () => {
			window.removeEventListener('pointerdown', closeMenuOnOutsidePointer);
			window.removeEventListener('keydown', closeMenuOnEscape);
		};
	});

	const activeWorkspace = $derived(getActiveWorkspace(page.url.pathname));
</script>

{#snippet githubIcon()}
	<svg
		viewBox="0 0 24 24"
		fill="none"
		stroke="currentColor"
		stroke-width="2"
		stroke-linecap="round"
		stroke-linejoin="round"
		class="h-5 w-5 shrink-0"
		aria-hidden="true"
	>
		<path
			d="M15 22v-4a4.8 4.8 0 0 0-1-3.5c3 0 6-2 6-5.5.08-1.25-.27-2.48-1-3.5.28-1.15.28-2.35 0-3.5 0 0-1 0-3 1.5-2.64-.5-5.36-.5-8 0C6 2 5 2 5 2c-.3 1.15-.3 2.35 0 3.5A5.403 5.403 0 0 0 4 9c0 3.5 3 5.5 6 5.5-.39.49-.68 1.05-.85 1.65-.17.6-.22 1.23-.15 1.85v4"
		/>
		<path d="M9 18c-4.51 2-5-2-7-2" />
	</svg>
{/snippet}

{#snippet linkedinIcon()}
	<svg
		viewBox="0 0 24 24"
		fill="none"
		stroke="currentColor"
		stroke-width="2"
		stroke-linecap="round"
		stroke-linejoin="round"
		class="h-5 w-5 shrink-0"
		aria-hidden="true"
	>
		<path d="M16 8a6 6 0 0 1 6 6v7h-4v-7a2 2 0 0 0-2-2 2 2 0 0 0-2 2v7h-4v-7a6 6 0 0 1 6-6z" />
		<rect width="4" height="12" x="2" y="9" />
		<circle cx="4" cy="4" r="2" />
	</svg>
{/snippet}

{#snippet mailIcon()}
	<svg
		viewBox="0 0 24 24"
		fill="none"
		stroke="currentColor"
		stroke-width="2"
		stroke-linecap="round"
		stroke-linejoin="round"
		class="h-5 w-5 shrink-0"
		aria-hidden="true"
	>
		<rect width="20" height="16" x="2" y="4" rx="2" />
		<path d="m22 7-8.97 5.7a1.94 1.94 0 0 1-2.06 0L2 7" />
	</svg>
{/snippet}

{#snippet downloadIcon()}
	<svg
		viewBox="0 0 24 24"
		fill="none"
		stroke="currentColor"
		stroke-width="2"
		stroke-linecap="round"
		stroke-linejoin="round"
		class="h-5 w-5 shrink-0"
		aria-hidden="true"
	>
		<path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4" />
		<polyline points="7 10 12 15 17 10" />
		<line x1="12" x2="12" y1="15" y2="3" />
	</svg>
{/snippet}

<!-- Desktop: floating pill -->
<div
	class="pointer-events-none fixed inset-x-0 z-[var(--z-dock)] hidden justify-center px-3 md:flex"
	style="bottom: max(0.75rem, env(safe-area-inset-bottom))"
>
	<nav
		aria-label="Links"
		class="pointer-events-auto flex items-center gap-1 rounded-full border border-border/70 bg-crust/35 p-1.5 shadow-window backdrop-blur-xl"
	>
		{#each socialLinks as link (link.id)}
			<!-- eslint-disable svelte/no-navigation-without-resolve -- external profile URL, not an app route -->
			<a
				href={link.href}
				aria-label={`${link.label} (opens in new tab)`}
				target="_blank"
				rel="noreferrer noopener"
				class={itemClass}
			>
				{#if link.id === 'github'}{@render githubIcon()}{:else}{@render linkedinIcon()}{/if}
				<span aria-hidden="true" class="hidden min-[420px]:inline">{link.label}</span>
			</a>
			<!-- eslint-enable svelte/no-navigation-without-resolve -->
		{/each}

		<button
			type="button"
			aria-label={`Copy email address: ${site.email}`}
			title={site.email}
			class={itemClass}
			onclick={copyEmail}
		>
			{@render mailIcon()}
			<span aria-hidden="true" class="hidden min-[420px]:inline">Email</span>
		</button>

		<!-- eslint-disable-next-line svelte/no-navigation-without-resolve -- static PDF asset, not an app route -->
		<a
			href={site.resumeHref}
			aria-label="Resume PDF"
			class={itemClass}
			rel="external"
			download
			onclick={notifyResumeDownload}
		>
			{@render downloadIcon()}
			<span aria-hidden="true" class="hidden min-[420px]:inline">Resume</span>
		</a>
	</nav>
</div>

<!-- Mobile: full-width bottom navigation with links menu -->
<div
	class="fixed inset-x-0 bottom-0 z-[var(--z-dock)] md:hidden"
	data-dock-mobile
	style="padding-bottom: env(safe-area-inset-bottom)"
>
	<nav
		aria-label="Workspaces"
		class="relative flex border-t border-border/70 bg-crust/40 font-mono backdrop-blur-xl"
	>
		{#if menuOpen}
			<nav
				id="dock-links-menu"
				aria-label="Links menu"
				bind:this={menuElement}
				class="absolute right-2 bottom-full mb-2 w-56 rounded-2xl border border-border/70 bg-crust/70 p-1.5 shadow-window backdrop-blur-xl"
			>
				{#each socialLinks as link (link.id)}
					<!-- eslint-disable svelte/no-navigation-without-resolve -- external profile URL, not an app route -->
					<a
						href={link.href}
						target="_blank"
						rel="noreferrer noopener"
						class={menuItemClass}
						onclick={() => (menuOpen = false)}
					>
						{#if link.id === 'github'}{@render githubIcon()}{:else}{@render linkedinIcon()}{/if}
						{link.label}
						<span class="sr-only">(opens in new tab)</span>
					</a>
					<!-- eslint-enable svelte/no-navigation-without-resolve -->
				{/each}

				<button
					type="button"
					aria-label={`Copy email address: ${site.email}`}
					class={menuItemClass}
					onclick={copyEmail}
				>
					{@render mailIcon()}Email
				</button>

				<!-- eslint-disable-next-line svelte/no-navigation-without-resolve -- static PDF asset, not an app route -->
				<a
					href={site.resumeHref}
					class={menuItemClass}
					rel="external"
					download
					onclick={() => {
						menuOpen = false;
						notifyResumeDownload();
					}}
				>
					{@render downloadIcon()}Resume PDF
				</a>
			</nav>
		{/if}

		<!-- eslint-disable svelte/no-navigation-without-resolve -- plain workspace hrefs from site.ts -->
		{#each workspaces as workspace (workspace.id)}
			<a
				href={workspace.href}
				aria-label={workspace.label}
				aria-current={activeWorkspace?.id === workspace.id ? 'page' : undefined}
				class="flex h-14 min-w-0 flex-1 flex-col items-center justify-center gap-0.5 px-1 text-[11px] leading-tight {activeWorkspace?.id ===
				workspace.id
					? 'font-semibold text-accent'
					: 'text-muted'}"
				onclick={() => (menuOpen = false)}
			>
				<span aria-hidden="true" class="leading-none tabular-nums">{workspace.shortcut}</span>
				<span aria-hidden="true" class="whitespace-nowrap">{workspace.shortLabel}</span>
				<span
					aria-hidden="true"
					class="h-1 w-1 rounded-full {activeWorkspace?.id === workspace.id
						? 'bg-accent'
						: 'bg-transparent'}"
				></span>
			</a>
		{/each}
		<!-- eslint-enable svelte/no-navigation-without-resolve -->

		<button
			type="button"
			bind:this={menuButtonElement}
			aria-expanded={menuOpen}
			aria-controls={menuOpen ? 'dock-links-menu' : undefined}
			aria-label="Links menu"
			class="flex h-14 w-16 shrink-0 flex-col items-center justify-center gap-1 border-l border-border text-[11px] leading-tight {menuOpen
				? 'text-accent'
				: 'text-muted'}"
			onclick={() => (menuOpen = !menuOpen)}
		>
			<svg viewBox="0 0 24 24" fill="currentColor" class="h-5 w-5" aria-hidden="true">
				<circle cx="5" cy="12" r="1.8" />
				<circle cx="12" cy="12" r="1.8" />
				<circle cx="19" cy="12" r="1.8" />
			</svg>
			<span aria-hidden="true">Links</span>
		</button>
	</nav>
</div>
