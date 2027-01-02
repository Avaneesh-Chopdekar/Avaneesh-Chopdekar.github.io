<script lang="ts">
	import { site } from '#lib/config/site.js';

	type Props = {
		title: string;
		description: string;
		/** Root-relative canonical path, e.g. `/projects/my-app`. Omit for non-indexable states. */
		path?: string;
		type?: 'website' | 'article';
		image?: string;
		noindex?: boolean;
		publishedTime?: string;
	};

	let {
		title,
		description,
		path,
		type = 'website',
		image = site.ogImage,
		noindex = false,
		publishedTime
	}: Props = $props();

	const canonical = $derived(path ? new URL(path, site.url).href : undefined);
	const ogImage = $derived(new URL(image, site.url).href);
</script>

<svelte:head>
	<title>{title}</title>
	<meta name="description" content={description} />
	{#if noindex}
		<meta name="robots" content="noindex, nofollow" />
	{/if}
	{#if canonical}
		<link rel="canonical" href={canonical} />
	{/if}

	<meta property="og:site_name" content={site.name} />
	<meta property="og:type" content={type} />
	<meta property="og:title" content={title} />
	<meta property="og:description" content={description} />
	{#if canonical}
		<meta property="og:url" content={canonical} />
	{/if}
	<meta property="og:image" content={ogImage} />
	<meta property="og:image:width" content="1200" />
	<meta property="og:image:height" content="630" />
	<meta property="og:image:alt" content={`${site.name} — ${site.role}`} />
	{#if publishedTime}
		<meta property="article:published_time" content={publishedTime} />
	{/if}

	<meta name="twitter:card" content="summary_large_image" />
	<meta name="twitter:title" content={title} />
	<meta name="twitter:description" content={description} />
	<meta name="twitter:image" content={ogImage} />
</svelte:head>
