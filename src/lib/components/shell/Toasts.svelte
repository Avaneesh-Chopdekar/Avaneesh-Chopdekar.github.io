<script lang="ts">
	import ToastItem from './ToastItem.svelte';
	import { toasts } from '#lib/stores/toasts.svelte.js';
</script>

<ol
	aria-live="polite"
	aria-label="Notifications"
	class="pointer-events-none fixed right-3 bottom-[calc(4.75rem+env(safe-area-inset-bottom))] z-[var(--z-toast)] flex w-[min(22rem,calc(100vw-1.5rem))] flex-col gap-2 md:right-4 md:bottom-24"
>
	{#each toasts.items as toast (toast.id)}
		<ToastItem {toast} />
	{/each}
</ol>
