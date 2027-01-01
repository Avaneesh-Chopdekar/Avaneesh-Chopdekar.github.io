<script lang="ts">
	import { page } from '$app/state';
	import { onMount, untrack } from 'svelte';
	import { site, workspaces } from '#lib/config/site.js';

	type BatteryManagerLike = EventTarget & {
		level: number;
		charging: boolean;
	};

	type ConnectionLike = EventTarget & {
		effectiveType?: string;
	};

	type NavigatorExtras = Navigator & {
		getBattery?: () => Promise<BatteryManagerLike>;
		bluetooth?: { getAvailability?: () => Promise<boolean> };
		connection?: ConnectionLike;
	};

	let now = $state<Date | null>(null);
	let wifiOnline = $state<boolean | null>(null);
	let connectionType = $state<string | null>(null);
	let bluetoothAvailable = $state<boolean | null>(null);
	let batteryLevel = $state<number | null>(null);
	let batteryCharging = $state<boolean | null>(null);
	let navElement = $state<HTMLElement | null>(null);
	let indicatorX = $state(0);
	let indicatorY = $state(0);
	let indicatorWidth = $state(0);
	let indicatorHeight = $state(0);
	let indicatorReady = $state(false);
	let selectedWorkspaceId = $state<string | null>(null);

	onMount(() => {
		let cancelled = false;
		let batteryManager: BatteryManagerLike | undefined;
		let updateBattery: (() => void) | undefined;

		const updateClock = () => {
			now = new Date();
		};
		updateClock();
		const interval = setInterval(updateClock, 1000);

		const resizeObserver = new ResizeObserver(() => updateWorkspaceIndicator());
		if (navElement) resizeObserver.observe(navElement);
		requestAnimationFrame(() => updateWorkspaceIndicator());
		window.addEventListener('resize', updateWorkspaceIndicator);
		void document.fonts?.ready.then(() => updateWorkspaceIndicator());

		// Releasing outside a workspace cancels the optimistic highlight; a genuine
		// click on a workspace link keeps it (see the link handlers below).
		const clearOptimisticHighlight = (event: PointerEvent) => {
			const target = event.target as Element | null;
			if (selectedWorkspaceId && !target?.closest?.('[data-workspace-id]')) {
				selectedWorkspaceId = null;
			}
		};
		window.addEventListener('pointerup', clearOptimisticHighlight);
		window.addEventListener('pointercancel', clearOptimisticHighlight);

		const nav = navigator as unknown as NavigatorExtras;
		const updateWifi = () => {
			wifiOnline = navigator.onLine;
			connectionType = nav.connection?.effectiveType ?? null;
		};
		updateWifi();
		window.addEventListener('online', updateWifi);
		window.addEventListener('offline', updateWifi);
		nav.connection?.addEventListener('change', updateWifi);

		void nav
			.getBattery?.()
			.then((manager) => {
				updateBattery = () => {
					if (cancelled) return;
					batteryLevel = manager.level;
					batteryCharging = manager.charging;
				};
				batteryManager = manager;
				updateBattery();
				manager.addEventListener('levelchange', updateBattery);
				manager.addEventListener('chargingchange', updateBattery);
			})
			.catch(() => {
				if (!cancelled) batteryLevel = null;
			});

		void nav.bluetooth
			?.getAvailability?.()
			.then((available) => {
				if (!cancelled) bluetoothAvailable = available;
			})
			.catch(() => {
				if (!cancelled) bluetoothAvailable = null;
			});

		return () => {
			cancelled = true;
			clearInterval(interval);
			resizeObserver.disconnect();
			window.removeEventListener('resize', updateWorkspaceIndicator);
			window.removeEventListener('pointerup', clearOptimisticHighlight);
			window.removeEventListener('pointercancel', clearOptimisticHighlight);
			window.removeEventListener('online', updateWifi);
			window.removeEventListener('offline', updateWifi);
			nav.connection?.removeEventListener('change', updateWifi);
			if (batteryManager && updateBattery) {
				batteryManager.removeEventListener('levelchange', updateBattery);
				batteryManager.removeEventListener('chargingchange', updateBattery);
			}
		};
	});

	const activeWorkspace = $derived(
		workspaces.find((workspace) =>
			workspace.href === '/'
				? page.url.pathname === '/'
				: page.url.pathname === workspace.href || page.url.pathname.startsWith(`${workspace.href}/`)
		)
	);

	const isActiveWorkspace = (id: string) => activeWorkspace?.id === id;

	// Optimistic highlight: set on press/click so the destination text turns dark
	// at the same moment the pill starts travelling, not after navigation ends.
	const highlightedWorkspaceId = $derived(selectedWorkspaceId ?? activeWorkspace?.id);

	const isHighlightedWorkspace = (id: string) => highlightedWorkspaceId === id;

	const barTitle = $derived(
		!activeWorkspace || activeWorkspace.id === 'home' ? site.name : activeWorkspace.label
	);

	const shortTitle = $derived(activeWorkspace?.id === 'home' ? site.name.split(' ')[0] : barTitle);

	function updateWorkspaceIndicator() {
		if (!navElement || !highlightedWorkspaceId) return;
		const activeLink = navElement.querySelector<HTMLElement>(
			`[data-workspace-id="${highlightedWorkspaceId}"]`
		);
		if (!activeLink) return;
		indicatorX = activeLink.offsetLeft;
		indicatorY = activeLink.offsetTop;
		indicatorWidth = activeLink.offsetWidth;
		indicatorHeight = activeLink.offsetHeight;
		indicatorReady = true;
	}

	$effect(() => {
		void highlightedWorkspaceId;
		const frame = requestAnimationFrame(() => updateWorkspaceIndicator());
		return () => cancelAnimationFrame(frame);
	});

	// Drop the optimistic highlight once the real page catches up (or changes by
	// other means, e.g. browser Back), so it never goes stale.
	$effect(() => {
		const currentId = activeWorkspace?.id;
		if (currentId && untrack(() => selectedWorkspaceId) !== currentId) {
			selectedWorkspaceId = null;
		}
	});

	const dateLabel = $derived(
		now
			? now.toLocaleDateString([], { weekday: 'short', day: '2-digit', month: 'short' })
			: '--- -- ---'
	);

	const timeLabel = $derived(
		now
			? now.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', hour12: false })
			: '--:--'
	);

	const wifiStatus = $derived(
		wifiOnline === null
			? 'Wi-Fi status unavailable'
			: wifiOnline
				? `Wi-Fi connected${connectionType ? `, ${connectionType}` : ''}`
				: 'Wi-Fi offline'
	);

	const bluetoothStatus = $derived(
		bluetoothAvailable === null
			? 'Bluetooth status unavailable'
			: bluetoothAvailable
				? 'Bluetooth available'
				: 'Bluetooth not available'
	);

	const batteryPercent = $derived(batteryLevel === null ? null : Math.round(batteryLevel * 100));

	const batteryStatus = $derived(
		batteryPercent === null
			? 'Battery status unavailable'
			: `Battery ${batteryPercent}%${batteryCharging ? ', charging' : ''}`
	);

	const batteryFillWidth = $derived(
		batteryLevel === null ? 0 : Math.max(0, Math.min(12, batteryLevel * 12))
	);
</script>

<header
	class="sticky top-0 z-[var(--z-bar)] border-b border-border bg-bar/90 font-mono backdrop-blur"
>
	<div
		class="mx-auto grid h-11 w-full max-w-6xl grid-cols-[minmax(0,1fr)_auto_minmax(0,1fr)] items-center gap-1.5 px-2 sm:h-12 sm:gap-3 sm:px-4"
	>
		<p
			class="min-w-0 justify-self-start truncate text-xs font-semibold text-foreground sm:text-sm"
			title={barTitle}
		>
			<span class="sm:hidden">{shortTitle}</span><span class="hidden sm:inline">{barTitle}</span>
		</p>

		<nav
			bind:this={navElement}
			aria-label="Workspaces"
			class="relative flex items-center gap-0.5 justify-self-center rounded-full border border-border bg-raised/70 p-0.5 sm:p-1"
		>
			<span
				class="workspace-indicator"
				style="width: {indicatorWidth}px; height: {indicatorHeight}px; opacity: {indicatorReady
					? 1
					: 0}; transform: translateX({indicatorX}px) translateY({indicatorY}px)"
				aria-hidden="true"
			></span>
			{#each workspaces as workspace (workspace.id)}
				<!-- eslint-disable svelte/no-navigation-without-resolve -- plain workspace hrefs from site.ts -->
				<a
					href={workspace.href}
					data-workspace-id={workspace.id}
					aria-label={workspace.label}
					aria-current={isActiveWorkspace(workspace.id) ? 'page' : undefined}
					class="relative z-10 inline-flex h-8 min-w-8 items-center justify-center gap-1.5 rounded-full px-2 text-xs hover:text-foreground active:text-accent-foreground sm:h-9 sm:min-w-9 sm:px-2.5 sm:text-sm {isHighlightedWorkspace(
						workspace.id
					)
						? 'font-semibold text-accent-foreground'
						: 'text-muted'}"
					onpointerdown={() => (selectedWorkspaceId = workspace.id)}
					onclick={() => (selectedWorkspaceId = workspace.id)}
				>
					<span aria-hidden="true" class="tabular-nums">{workspace.shortcut}</span>
					<span aria-hidden="true" class="hidden lg:inline">{workspace.label}</span>
				</a>
				<!-- eslint-enable svelte/no-navigation-without-resolve -->
			{/each}
		</nav>

		<div class="flex items-center gap-1.5 justify-self-end sm:gap-2.5">
			<span role="img" aria-label={wifiStatus} title={wifiStatus} class="inline-flex">
				<svg
					viewBox="0 0 24 24"
					fill="none"
					stroke="currentColor"
					stroke-width="2"
					stroke-linecap="round"
					stroke-linejoin="round"
					class="h-4 w-4 sm:h-5 sm:w-5 {wifiOnline === false
						? 'text-danger'
						: wifiOnline
							? 'text-accent'
							: 'text-muted'}"
					aria-hidden="true"
				>
					{#if wifiOnline === false}
						<path d="M12 20h.01" />
						<path d="M8.5 16.429a5 5 0 0 1 7 0" />
						<path d="M5 12.859a10 10 0 0 1 5.17-2.69" />
						<path d="M19 12.859a10 10 0 0 0-2.007-1.523" />
						<path d="M2 8.82a15 15 0 0 1 4.177-2.643" />
						<path d="M22 8.82a15 15 0 0 0-11.288-3.764" />
						<path d="m2 2 20 20" />
					{:else}
						<path d="M12 20h.01" />
						<path d="M2 8.82a15 15 0 0 1 20 0" />
						<path d="M5 12.859a10 10 0 0 1 14 0" />
						<path d="M8.5 16.429a5 5 0 0 1 7 0" />
					{/if}
				</svg>
			</span>

			<span
				role="img"
				aria-label={bluetoothStatus}
				title={bluetoothStatus}
				class="hidden sm:inline-flex"
			>
				<svg
					viewBox="0 0 24 24"
					fill="none"
					stroke="currentColor"
					stroke-width="2"
					stroke-linecap="round"
					stroke-linejoin="round"
					class="h-4 w-4 sm:h-5 sm:w-5 {bluetoothAvailable ? 'text-accent' : 'text-muted'}"
					aria-hidden="true"
				>
					<path d="m7 7 10 10-5 5V2l5 5L7 17" />
				</svg>
			</span>

			<span
				role="img"
				aria-label={batteryStatus}
				title={batteryStatus}
				class="hidden items-center gap-1 sm:inline-flex"
			>
				<svg
					viewBox="0 0 24 24"
					fill="none"
					stroke="currentColor"
					stroke-width="2"
					stroke-linecap="round"
					stroke-linejoin="round"
					class="h-4 w-4 sm:h-5 sm:w-5 {batteryCharging ? 'text-accent' : 'text-muted'}"
					aria-hidden="true"
				>
					<rect x="2" y="7" width="16" height="10" rx="2" />
					<line x1="22" x2="22" y1="11" y2="13" />
					{#if batteryLevel !== null}
						<rect
							x="4"
							y="9"
							width={batteryFillWidth}
							height="6"
							rx="1"
							fill="currentColor"
							stroke="none"
						/>
					{/if}
				</svg>
				<span aria-hidden="true" class="hidden text-xs text-muted tabular-nums lg:inline">
					{batteryPercent === null ? '--%' : `${batteryPercent}%`}
				</span>
			</span>

			<time
				class="min-w-[5ch] shrink-0 text-right text-xs whitespace-nowrap text-accent tabular-nums sm:text-sm md:min-w-[18ch]"
				datetime={now?.toISOString()}
				title={now?.toLocaleString([], { dateStyle: 'full', timeStyle: 'medium' })}
			>
				<span class="hidden md:inline">{dateLabel} · </span>{timeLabel}
			</time>
		</div>
	</div>
</header>

<style>
	.workspace-indicator {
		position: absolute;
		top: 0;
		left: 0;
		border-radius: 9999px;
		background: var(--accent);
		pointer-events: none;
		transition:
			transform var(--motion-window) var(--ease-window),
			opacity var(--motion-window) var(--ease-window);
	}

	@media (prefers-reduced-motion: reduce) {
		.workspace-indicator {
			transition: none;
		}
	}
</style>
