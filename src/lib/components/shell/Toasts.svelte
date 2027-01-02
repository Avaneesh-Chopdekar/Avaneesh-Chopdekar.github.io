<script lang="ts">
	import ToastItem from './ToastItem.svelte';
	import { toasts } from '#lib/stores/toasts.svelte.js';
</script>

<ol
	aria-live="polite"
	aria-label="Notifications"
	class="pointer-events-none fixed top-[calc(3.5rem+env(safe-area-inset-top))] right-3 z-[var(--z-toast)] flex w-[min(22rem,calc(100vw-1.5rem))] flex-col gap-2 sm:top-[3.75rem] md:right-4"
>
	{#each toasts.items as toast (toast.id)}
		<ToastItem {toast} />
	{/each}
</ol>
