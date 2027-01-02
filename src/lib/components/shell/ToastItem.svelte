<script lang="ts">
	import { onMount } from 'svelte';
	import { toasts, type Toast } from '#lib/stores/toasts.svelte.js';

	type Props = {
		toast: Toast;
	};

	let { toast }: Props = $props();

	let leaving = $state(false);
	let removeTimer: ReturnType<typeof setTimeout> | undefined;
	let autoTimer: ReturnType<typeof setTimeout> | undefined;
	let paused = $state(false);

	const TOAST_DURATION = 5000;

	function close() {
		if (leaving) return;
		const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
		if (reducedMotion) {
			toasts.dismiss(toast.id);
			return;
		}
		leaving = true;
		removeTimer = setTimeout(() => toasts.dismiss(toast.id), 180);
	}

	function startAutoTimer() {
		autoTimer = setTimeout(() => {
			if (!paused) close();
		}, TOAST_DURATION);
	}

	function pause() {
		if (paused) return;
		paused = true;
		if (autoTimer) {
			clearTimeout(autoTimer);
			autoTimer = undefined;
		}
	}

	function resume() {
		if (!paused) return;
		paused = false;
		startAutoTimer();
	}

	onMount(() => {
		startAutoTimer();
		return () => {
			clearTimeout(autoTimer);
			clearTimeout(removeTimer);
		};
	});
</script>

<li
	class="toast {leaving ? 'toast--leaving' : ''}"
	onmouseenter={pause}
	onmouseleave={resume}
	onfocusin={pause}
	onfocusout={resume}
>
	<div class="toast__bar">
		<span class="toast__dots" aria-hidden="true">
			<span></span><span></span><span></span>
		</span>
		<p class="toast__title">notification</p>
		<button type="button" class="toast__close" aria-label="Dismiss notification" onclick={close}>
			<svg
				viewBox="0 0 24 24"
				fill="none"
				stroke="currentColor"
				stroke-width="2"
				stroke-linecap="round"
				class="h-4 w-4"
				aria-hidden="true"
			>
				<path d="M18 6 6 18" />
				<path d="m6 6 12 12" />
			</svg>
		</button>
	</div>
	<div class="toast__body">
		<span class="toast__icon toast__icon--{toast.tone}" aria-hidden="true">
			{#if toast.tone === 'success'}
				<svg
					viewBox="0 0 24 24"
					fill="none"
					stroke="currentColor"
					stroke-width="2.5"
					stroke-linecap="round"
					stroke-linejoin="round"
					class="h-4 w-4"
				>
					<path d="M20 6 9 17l-5-5" />
				</svg>
			{:else}
				<svg
					viewBox="0 0 24 24"
					fill="none"
					stroke="currentColor"
					stroke-width="2"
					stroke-linecap="round"
					stroke-linejoin="round"
					class="h-4 w-4"
				>
					<circle cx="12" cy="12" r="10" />
					<path d="M12 16v-4" />
					<path d="M12 8h.01" />
				</svg>
			{/if}
		</span>
		<p class="toast__message">{toast.message}</p>
	</div>
</li>

<style>
	.toast {
		pointer-events: auto;
		overflow: hidden;
		border: 1px solid color-mix(in srgb, var(--border-strong) 80%, transparent);
		border-radius: 0.9rem;
		background: color-mix(in srgb, var(--bg-bar) 58%, transparent);
		box-shadow: var(--window-shadow);
		backdrop-filter: blur(16px) saturate(1.15);
		-webkit-backdrop-filter: blur(16px) saturate(1.15);
		animation: toast-in 200ms var(--ease-window) both;
	}

	.toast--leaving {
		animation: toast-out 180ms ease-in both;
	}

	.toast__bar {
		display: flex;
		align-items: center;
		gap: 0.5rem;
		padding: 0.3rem 0.4rem 0.3rem 0.75rem;
		border-bottom: 1px solid var(--border);
	}

	.toast__dots {
		display: inline-flex;
		gap: 0.3rem;
	}

	.toast__dots span {
		width: 0.45rem;
		height: 0.45rem;
		border-radius: 9999px;
		background: var(--border-strong);
	}

	.toast__dots span:first-child {
		background: var(--accent);
	}

	.toast__title {
		margin: 0;
		font-family: var(--font-display);
		font-size: 0.6875rem;
		letter-spacing: 0.12em;
		text-transform: uppercase;
		color: var(--text-secondary);
	}

	.toast__close {
		display: inline-flex;
		width: 2.75rem;
		height: 2.75rem;
		flex: none;
		align-items: center;
		justify-content: center;
		margin-left: auto;
		border-radius: 0.5rem;
		color: var(--text-secondary);
	}

	.toast__close:hover {
		background: var(--hover);
		color: var(--text-primary);
	}

	.toast__body {
		display: flex;
		align-items: flex-start;
		gap: 0.65rem;
		padding: 0.7rem 0.85rem 0.85rem;
	}

	.toast__icon {
		display: inline-flex;
		width: 1.5rem;
		height: 1.5rem;
		flex: none;
		align-items: center;
		justify-content: center;
		margin-top: 0.05rem;
		border-radius: 9999px;
	}

	.toast__icon--success {
		color: var(--ctp-crust);
		background: var(--success);
	}

	.toast__icon--info {
		color: var(--accent-foreground);
		background: var(--accent);
	}

	.toast__message {
		margin: 0;
		font-size: 0.875rem;
		line-height: 1.4;
	}

	@keyframes toast-in {
		from {
			opacity: 0;
			transform: translateY(-10px) scale(0.98);
		}

		to {
			opacity: 1;
			transform: none;
		}
	}

	@keyframes toast-out {
		to {
			opacity: 0;
			transform: translateY(-6px) scale(0.98);
		}
	}

	@media (prefers-reduced-motion: reduce) {
		.toast,
		.toast--leaving {
			animation: none;
		}
	}
</style>
