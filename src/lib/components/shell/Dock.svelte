<script lang="ts">
	import { onDestroy } from 'svelte';
	import { site, socialLinks } from '#lib/config/site.js';

	// Icons adapted from Lucide (ISC License), inlined to avoid an icon dependency.
	const itemClass =
		'inline-flex h-11 min-w-11 items-center justify-center gap-2 rounded-full px-3 font-mono text-sm text-muted hover:bg-hover hover:text-foreground';

	let copied = $state(false);
	let copyTimer: ReturnType<typeof setTimeout> | undefined;

	async function copyEmail() {
		try {
			await navigator.clipboard.writeText(site.email);
		} catch {
			const textarea = document.createElement('textarea');
			textarea.value = site.email;
			textarea.setAttribute('readonly', '');
			textarea.style.position = 'fixed';
			textarea.style.opacity = '0';
			document.body.appendChild(textarea);
			textarea.select();
			let succeeded: boolean;
			try {
				succeeded = document.execCommand('copy');
			} catch {
				succeeded = false;
			}
			document.body.removeChild(textarea);
			if (!succeeded) return;
		}

		copied = true;
		clearTimeout(copyTimer);
		copyTimer = setTimeout(() => {
			copied = false;
		}, 2000);
	}

	onDestroy(() => clearTimeout(copyTimer));
</script>

<div
	class="pointer-events-none fixed inset-x-0 z-[var(--z-dock)] flex justify-center px-3"
	style="bottom: max(0.75rem, env(safe-area-inset-bottom))"
>
	<nav
		aria-label="Links"
		class="pointer-events-auto flex items-center gap-1 rounded-full border border-border bg-crust/90 p-1.5 shadow-window backdrop-blur"
	>
		{#each socialLinks as link (link.id)}
			<!-- eslint-disable svelte/no-navigation-without-resolve -- external profile URL, not an app route -->
			<a
				href={link.href}
				aria-label={link.label}
				target="_blank"
				rel="noreferrer noopener"
				class={itemClass}
			>
				{#if link.id === 'github'}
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
				{:else}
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
							d="M16 8a6 6 0 0 1 6 6v7h-4v-7a2 2 0 0 0-2-2 2 2 0 0 0-2 2v7h-4v-7a6 6 0 0 1 6-6z"
						/>
						<rect width="4" height="12" x="2" y="9" />
						<circle cx="4" cy="4" r="2" />
					</svg>
				{/if}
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
			{#if copied}
				<svg
					viewBox="0 0 24 24"
					fill="none"
					stroke="currentColor"
					stroke-width="2"
					stroke-linecap="round"
					stroke-linejoin="round"
					class="h-5 w-5 shrink-0 text-accent"
					aria-hidden="true"
				>
					<path d="M20 6 9 17l-5-5" />
				</svg>
				<span aria-hidden="true" class="hidden text-accent min-[420px]:inline">Copied</span>
			{:else}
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
				<span aria-hidden="true" class="hidden min-[420px]:inline">Email</span>
			{/if}
		</button>

		<!-- eslint-disable-next-line svelte/no-navigation-without-resolve -- static PDF asset, not an app route -->
		<a href={site.resumeHref} aria-label="Resume PDF" class={itemClass} rel="external" download>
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
			<span aria-hidden="true" class="hidden min-[420px]:inline">Resume</span>
		</a>
	</nav>

	<span class="sr-only" aria-live="polite">
		{#if copied}Email address copied{/if}
	</span>
</div>
