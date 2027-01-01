<script lang="ts">
	import { onDestroy } from 'svelte';
	import { site, socialLinks } from '#lib/config/site.js';
	import Window from '#lib/components/shell/Window.svelte';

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

	const rowClass =
		'flex min-h-11 w-full items-center gap-3 rounded-xl border border-border bg-raised px-3 py-2 text-left hover:border-accent';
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

{#snippet checkIcon()}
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

<h1 class="sr-only">About</h1>

<div class="grid gap-[var(--window-gap)] md:grid-cols-2">
	<Window title="about" meta="workspace 4" id="about-main" headingLevel={1} class="md:col-span-2">
		<p class="text-lg">{site.name} — {site.role}</p>
		<p class="mt-3">
			TODO: Add a short bio here — where you're based, what you enjoy building, and what you're
			looking for next.
		</p>

		<dl class="mt-5 grid gap-3 sm:grid-cols-[8rem_1fr]">
			<div class="flex gap-2 sm:contents">
				<dt class="font-mono text-xs text-muted uppercase">Name</dt>
				<dd>{site.name}</dd>
			</div>
			<div class="flex gap-2 sm:contents">
				<dt class="font-mono text-xs text-muted uppercase">Role</dt>
				<dd>{site.role}</dd>
			</div>
			<div class="flex gap-2 sm:contents">
				<dt class="font-mono text-xs text-muted uppercase">Email</dt>
				<dd class="break-all">{site.email}</dd>
			</div>
		</dl>
	</Window>

	<Window title="contact" id="contact-main" style="--window-delay: 60ms">
		<p>You can reach me here:</p>
		<ul class="mt-3 grid gap-2">
			<li>
				<button
					type="button"
					aria-label={`Copy email address: ${site.email}`}
					class={rowClass}
					onclick={copyEmail}
				>
					{#if copied}{@render checkIcon()}{:else}{@render mailIcon()}{/if}
					<span class="min-w-0">
						<span class="block font-mono text-[11px] text-muted uppercase">Email</span>
						<span class="block truncate">{site.email}</span>
					</span>
					<span aria-hidden="true" class="ml-auto shrink-0 font-mono text-xs text-muted">
						{copied ? 'Copied' : 'Copy'}
					</span>
				</button>
			</li>
			<li>
				<a href={`mailto:${site.email}`} class={rowClass}>
					{@render mailIcon()}
					<span>Write an email</span>
					<span aria-hidden="true" class="ml-auto font-mono text-xs text-muted">↗</span>
				</a>
			</li>
			{#each socialLinks as link (link.id)}
				<li>
					<!-- eslint-disable svelte/no-navigation-without-resolve -- external profile URL, not an app route -->
					<a href={link.href} target="_blank" rel="noreferrer noopener" class={rowClass}>
						{#if link.id === 'github'}{@render githubIcon()}{:else}{@render linkedinIcon()}{/if}
						<span>{link.label}</span>
						<span aria-hidden="true" class="ml-auto font-mono text-xs text-muted">↗</span>
					</a>
					<!-- eslint-enable svelte/no-navigation-without-resolve -->
				</li>
			{/each}
		</ul>
		<span class="sr-only" aria-live="polite">
			{#if copied}Email address copied{/if}
		</span>
	</Window>

	<Window title="resume" id="resume-main" style="--window-delay: 120ms">
		<p>One-page resume with my experience, projects, and skills.</p>
		<p class="mt-4">
			<!-- eslint-disable-next-line svelte/no-navigation-without-resolve -- static PDF asset, not an app route -->
			<a
				href={site.resumeHref}
				download
				rel="external"
				class="inline-flex h-11 items-center gap-1.5 rounded-full bg-accent px-4 font-mono text-sm font-semibold text-accent-foreground transition-opacity hover:opacity-90"
			>
				{@render downloadIcon()} Download resume (PDF)
			</a>
		</p>
		<p class="mt-3 font-mono text-xs text-muted">
			TODO: replace <code>static/resume.pdf</code> with the real resume.
		</p>
	</Window>
</div>
