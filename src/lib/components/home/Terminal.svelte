<script lang="ts">
	import 'xterm/css/xterm.css';
	import { onMount } from 'svelte';
	import type { Terminal } from 'xterm';

	let container: HTMLElement | undefined;
	let term: Terminal | undefined;
	let observer: ResizeObserver | undefined;

	function fit() {
		if (!term || !container) return;
		const cols = Math.max(20, Math.floor(container.clientWidth / 8.6));
		const rows = Math.max(5, Math.floor(container.clientHeight / 17) - 1);
		term.resize(cols, rows);
	}

	onMount(() => {
		if (!container) return;
		let cancelled = false;

		void import('xterm').then(({ Terminal: TerminalCtor }) => {
			if (cancelled || !container) return;
			term = new TerminalCtor({ screenReaderMode: true });
			term.open(container);
			term.writeln('Welcome to the portfolio terminal');
			term.writeln('TODO: add more terminal output here.');
			fit();
			observer = new ResizeObserver(fit);
			observer.observe(container);
		});

		return () => {
			cancelled = true;
			observer?.disconnect();
			term?.dispose();
		};
	});
</script>

<p>Welcome to the portfolio terminal</p>
<div bind:this={container} class="h-64 w-full"></div>
