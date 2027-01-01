<script lang="ts">
	import { onMount } from 'svelte';
	import type { ContentMedia } from '#lib/content/content.js';

	type Props = {
		media?: ContentMedia;
		title: string;
		variant: 'list' | 'detail';
	};

	let { media, title, variant }: Props = $props();

	let videoElement = $state<HTMLVideoElement | null>(null);

	const isVideo = $derived(media ? /\.(mp4|webm)(\?.*)?$/i.test(media.src) : false);
	const isPortrait = $derived(media?.orientation === 'portrait');

	const containerClass = $derived(
		!media
			? 'aspect-video w-full'
			: isPortrait
				? variant === 'detail'
					? 'mx-auto aspect-[3/4] w-full max-w-72'
					: 'aspect-[3/4] w-full'
				: 'aspect-video w-full'
	);

	onMount(() => {
		const video = videoElement;
		if (!video || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;

		const observer = new IntersectionObserver(
			(entries) => {
				for (const entry of entries) {
					if (entry.isIntersecting) {
						void video.play().catch(() => undefined);
					} else {
						video.pause();
					}
				}
			},
			{ threshold: 0.25 }
		);
		observer.observe(video);
		return () => observer.disconnect();
	});
</script>

<div
	class="relative overflow-hidden rounded-[calc(var(--window-radius)-4px)] border border-border bg-crust {containerClass}"
>
	{#if media && isVideo}
		<video
			bind:this={videoElement}
			class="absolute inset-0 h-full w-full object-cover transition-transform duration-200 motion-safe:group-hover:scale-[1.03] {isPortrait
				? 'object-top'
				: 'object-center'}"
			src={media.src}
			poster={media.poster}
			aria-label={media.alt}
			title={media.alt}
			muted
			loop
			playsinline
			preload="metadata"
		></video>
	{:else if media}
		<img
			class="absolute inset-0 h-full w-full object-cover transition-transform duration-200 motion-safe:group-hover:scale-[1.03] {isPortrait
				? 'object-top'
				: 'object-center'}"
			src={media.src}
			alt={media.alt}
			loading="lazy"
		/>
	{:else}
		<div class="absolute inset-0 flex flex-col items-center justify-center gap-1 p-4 text-center">
			<span aria-hidden="true" class="font-mono text-xs text-muted">~/preview</span>
			<span class="font-mono text-xs text-muted">
				TODO: add a {isPortrait ? 'portrait' : 'landscape'} preview (video/GIF) for {title}
			</span>
		</div>
	{/if}
</div>
