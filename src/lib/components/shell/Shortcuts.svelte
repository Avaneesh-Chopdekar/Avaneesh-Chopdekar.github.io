<script lang="ts">
	import { shortcuts } from '#lib/stores/shortcuts.svelte.js';

	let dialog = $state<HTMLDialogElement | null>(null);

	$effect(() => {
		if (!dialog) return;
		if (shortcuts.open && !dialog.open) dialog.showModal();
		if (!shortcuts.open && dialog.open) dialog.close();
	});
</script>

<button
	type="button"
	aria-label="Keyboard shortcuts"
	aria-haspopup="dialog"
	title="Keyboard shortcuts"
	onclick={() => (shortcuts.open = true)}
	class="fixed right-3 bottom-[calc(4.25rem+env(safe-area-inset-bottom))] z-[var(--z-dock)] hidden h-11 w-11 items-center justify-center rounded-full border border-border/70 bg-crust/40 font-mono text-sm font-semibold text-accent shadow-window backdrop-blur-xl hover:border-accent md:right-4 md:bottom-4 md:inline-flex md:h-9 md:w-9"
>
	?
</button>

<dialog
	bind:this={dialog}
	aria-labelledby="shortcuts-title"
	onclose={() => (shortcuts.open = false)}
	oncancel={() => (shortcuts.open = false)}
	class="shortcuts-dialog"
>
	<div class="shortcuts-card">
		<header class="flex items-center justify-between gap-4 border-b border-border pb-3">
			<h2 id="shortcuts-title" class="font-mono text-sm font-semibold text-foreground">
				Shortcuts
			</h2>
			<button
				type="button"
				aria-label="Close shortcuts"
				onclick={() => (shortcuts.open = false)}
				class="inline-flex h-11 w-11 items-center justify-center rounded-full font-mono text-xl text-muted hover:text-foreground md:h-8 md:w-8"
			>
				×
			</button>
		</header>
		<dl class="mt-4 grid gap-3 font-mono text-xs">
			<div class="flex items-center justify-between gap-4">
				<dt class="text-muted">Switch workspace</dt>
				<dd><kbd>1</kbd>–<kbd>4</kbd></dd>
			</div>
			<div class="flex items-center justify-between gap-4">
				<dt class="text-muted">Swap focused window</dt>
				<dd><kbd>Super</kbd> + <kbd>←</kbd> <kbd>↑</kbd> <kbd>→</kbd> <kbd>↓</kbd></dd>
			</div>
			<div class="flex items-center justify-between gap-4">
				<dt class="text-muted">Swap by dragging</dt>
				<dd>Drag a window title bar</dd>
			</div>
			<div class="flex items-center justify-between gap-4">
				<dt class="text-muted">Close this dialog</dt>
				<dd><kbd>Esc</kbd></dd>
			</div>
		</dl>
	</div>
</dialog>

<style>
	.shortcuts-dialog {
		margin: auto;
		padding: 0;
		border: none;
		background: transparent;
		color: var(--text-primary);
		max-width: calc(100vw - 1.5rem);
	}

	.shortcuts-dialog::backdrop {
		background: rgb(0 0 0 / 65%);
	}

	.shortcuts-card {
		width: min(26rem, calc(100vw - 1.5rem));
		padding: 1.25rem;
		border: 1px solid var(--border-strong);
		border-radius: var(--window-radius);
		background: color-mix(in srgb, var(--bg-window) 72%, transparent);
		box-shadow: var(--window-shadow);
		-webkit-backdrop-filter: blur(18px) saturate(1.15);
		backdrop-filter: blur(18px) saturate(1.15);
		animation: dialog-in var(--motion-window) var(--ease-window);
	}

	@keyframes dialog-in {
		from {
			opacity: 0;
			transform: translateY(6px) scale(0.98);
		}

		to {
			opacity: 1;
			transform: none;
		}
	}

	kbd {
		display: inline-block;
		padding: 0.1rem 0.4rem;
		border: 1px solid var(--border-strong);
		border-radius: 0.35rem;
		background: var(--bg-raised);
		color: var(--accent);
	}

	@media (prefers-reduced-motion: reduce) {
		.shortcuts-card {
			animation: none;
		}
	}
</style>
