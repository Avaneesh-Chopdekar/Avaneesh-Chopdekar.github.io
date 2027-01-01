<script lang="ts">
	import { onMount } from 'svelte';

	const SESSION_KEY = 'portfolio-lockscreen-seen';
	const DURATION_MS = 1500;

	let dismissed = $state(false);
	let timeLabel = $state('--:--');
	let dateLabel = $state('');
	let timeout: ReturnType<typeof setTimeout> | undefined;

	function dismiss() {
		if (dismissed) return;
		dismissed = true;
		clearTimeout(timeout);
		window.removeEventListener('keydown', dismiss);
		document.documentElement.removeAttribute('data-lockscreen');
	}

	onMount(() => {
		// The inline script in app.html sets data-lockscreen="pending" before
		// first paint (JS on, no reduced motion, not seen this session). CSS
		// only shows the overlay in that state, so without JS it stays hidden.
		if (document.documentElement.dataset.lockscreen !== 'pending') {
			dismissed = true;
			return;
		}

		try {
			sessionStorage.setItem(SESSION_KEY, '1');
		} catch {
			// Storage unavailable: still show the lockscreen this once.
		}

		const now = new Date();
		timeLabel = now.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', hour12: false });
		dateLabel = now.toLocaleDateString([], { weekday: 'long', day: 'numeric', month: 'long' });

		timeout = setTimeout(dismiss, DURATION_MS);
		window.addEventListener('keydown', dismiss);
		return () => {
			clearTimeout(timeout);
			window.removeEventListener('keydown', dismiss);
		};
	});
</script>

{#if !dismissed}
	<div class="lockscreen-overlay" aria-hidden="true" onpointerdown={dismiss}>
		<div class="flex flex-col items-center gap-2 text-center">
			<p class="font-mono text-xs tracking-widest text-muted uppercase">~/home</p>
			<p class="font-mono text-5xl font-semibold text-foreground tabular-nums sm:text-6xl">
				{timeLabel}
			</p>
			<p class="font-mono text-sm text-muted">{dateLabel}</p>
			<p class="lockscreen-dots mt-4 font-mono text-2xl text-accent" aria-hidden="true">
				<span style="animation-delay: 0ms">•</span><span style="animation-delay: 350ms">
					•
				</span><span style="animation-delay: 700ms">•</span><span style="animation-delay: 1050ms">
					•
				</span>
			</p>
			<p class="mt-2 font-mono text-xs text-muted">Click, tap, or press any key</p>
		</div>
	</div>
{/if}

<style>
	.lockscreen-overlay {
		display: none;
		position: fixed;
		inset: 0;
		z-index: var(--z-lockscreen);
		align-items: center;
		justify-content: center;
		padding: 1rem;
		background: color-mix(in srgb, var(--bg-bar) 92%, transparent);
		backdrop-filter: blur(12px);
		cursor: pointer;
	}

	.lockscreen-dots span {
		opacity: 0;
		animation: dot-in 150ms ease-out forwards;
	}

	@keyframes dot-in {
		to {
			opacity: 1;
		}
	}

	@media (prefers-reduced-motion: reduce) {
		.lockscreen-overlay {
			display: none !important;
		}

		.lockscreen-dots span {
			animation: none;
		}
	}
</style>
