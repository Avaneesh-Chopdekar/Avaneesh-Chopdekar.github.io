<script lang="ts">
	import { onMount } from 'svelte';
	import { goto } from '$app/navigation';
	import { resolve } from '$app/paths';
	import { site, socialLinks } from '#lib/config/site.js';
	import type { CaseStudyEntry, ProjectEntry } from '#lib/content/content.js';
	import 'xterm/css/xterm.css';
	import type { Terminal as XtermTerminal } from 'xterm';

	type Props = {
		projects: ProjectEntry[];
		caseStudies: CaseStudyEntry[];
	};

	let { projects, caseStudies }: Props = $props();

	let container: HTMLElement | undefined;
	let fallback: HTMLElement | undefined;
	let term: XtermTerminal | undefined;
	let observer: ResizeObserver | undefined;
	let input = '';
	let history: string[] = [];
	let historyIndex = 0;
	const bootTime = Date.now();

	// Catppuccin Mocha ANSI palette (matches src/app.css).
	const c = {
		reset: '\x1b[0m',
		mauve: '\x1b[1;35m',
		blue: '\x1b[34m',
		green: '\x1b[1;32m',
		red: '\x1b[31m',
		dim: '\x1b[90m'
	};

	const prompt = `${c.green}guest@portfolio${c.reset}:${c.blue}~${c.reset}${c.mauve}$ ${c.reset}`;

	const theme = {
		background: '#181825',
		foreground: '#cdd6f4',
		cursor: '#cba6f7',
		cursorAccent: '#181825',
		selectionBackground: '#45475a',
		black: '#11111b',
		red: '#f38ba8',
		green: '#a6e3a1',
		yellow: '#f9e2af',
		blue: '#89b4fa',
		magenta: '#cba6f7',
		cyan: '#94e2d5',
		white: '#cdd6f4',
		brightBlack: '#6c7086',
		brightRed: '#f38ba8',
		brightGreen: '#a6e3a1',
		brightYellow: '#f9e2af',
		brightBlue: '#89b4fa',
		brightMagenta: '#cba6f7',
		brightCyan: '#94e2d5',
		brightWhite: '#f5e0dc'
	};

	const fallbackText = [
		'   ▄▄▄▄▄    guest@portfolio',
		'  ██   ██   ──────────────────────',
		'  ███████   Theme: Catppuccin Mocha',
		'  ██   ██   Shell: portfolio-sh',
		'  ██   ██   Type "help" for commands.',
		'            guest@portfolio:~$ '
	].join('\n');

	function write(...lines: string[]) {
		term?.writeln(lines.join('\r\n'));
	}

	function printPrompt() {
		term?.write(prompt);
	}

	function uptime() {
		const seconds = Math.floor((Date.now() - bootTime) / 1000);
		const hours = Math.floor(seconds / 3600);
		const minutes = Math.floor((seconds % 3600) / 60);
		if (hours > 0) return `${hours}h ${minutes}m`;
		if (minutes > 0) return `${minutes}m ${seconds % 60}s`;
		return `${seconds}s`;
	}

	// Platform ASCII logos, chosen from browser platform/user-agent hints.
	const logos = {
		windows: [' ████ ████', ' ████ ████', '          ', ' ████ ████', ' ████ ████'],
		macos: ['    ▄▄    ', '  ▄████▄  ', ' ██▀  ▀█▀ ', '  ▀████▀  ', '   ▀▀▀▀   '],
		linux: ['   ▄██▄   ', '  ██● ●██ ', '  ██  ██  ', '   ▀██▀   ', '  ▄█▀▀█▄  '],
		android: ['  │  │    ', ' ▄██████▄ ', ' ██●  ●██ ', ' ████████ ', '  ▀████▀  '],
		ios: ['  ┌────┐  ', '  │    │  ', '  │ ●● │  ', '  │  ○ │  ', '  └────┘  '],
		web: ['  ▄▄▄▄▄▄  ', ' ▄██████▄ ', ' ██ ▄▄ ██ ', ' ▀██████▀ ', '  ▀▀▀▀▀▀  ']
	} as const;

	function detectPlatform(): { label: string; logo: readonly string[] } {
		const nav = navigator as Navigator & { userAgentData?: { platform?: string } };
		const raw =
			`${nav.userAgentData?.platform ?? ''} ${navigator.platform ?? ''} ${navigator.userAgent ?? ''}`.toLowerCase();
		if (/iphone|ipad|ipod|ios/.test(raw)) return { label: 'iOS', logo: logos.ios };
		if (/android/.test(raw)) return { label: 'Android', logo: logos.android };
		if (/win/.test(raw)) return { label: 'Windows', logo: logos.windows };
		if (/mac/.test(raw)) return { label: 'macOS', logo: logos.macos };
		if (/linux|x11|ubuntu|fedora|arch|debian/.test(raw)) {
			return { label: 'Linux', logo: logos.linux };
		}
		return { label: 'Web', logo: logos.web };
	}

	function fastfetch() {
		const { label, logo } = detectPlatform();
		const narrow = (term?.cols ?? 80) < 52;
		const info: [string, string][] = [
			['', `${c.mauve}guest@portfolio${c.reset}`],
			['', `${c.dim}${'─'.repeat(narrow ? 14 : 23)}${c.reset}`],
			['OS', label],
			['Host', location.host],
			['Theme', 'Catppuccin Mocha'],
			['Shell', narrow ? 'portfolio-sh' : 'portfolio-sh 1.0'],
			['Terminal', narrow ? 'xterm.js' : 'xterm.js 5.3'],
			['Resolution', `${screen.width}x${screen.height}`],
			['Uptime', uptime()],
			...(narrow
				? ([
						['Projects', String(projects.length)],
						['Case studies', String(caseStudies.length)]
					] as [string, string][])
				: ([['Work', `${projects.length} projects / ${caseStudies.length} case studies`]] as [
						string,
						string
					][]))
		];
		if (narrow) {
			for (const line of logo) write(`${c.mauve}${line}${c.reset}`);
			write('');
			for (const [key, value] of info) {
				write(key ? `${c.blue}${key.padEnd(13)}${c.reset}${value}` : value);
			}
		} else {
			for (let i = 0; i < Math.max(logo.length, info.length); i++) {
				const left = `${c.mauve}${(logo[i] ?? '').padEnd(12)}${c.reset}`;
				const [key, value] = info[i] ?? ['', ''];
				const right = key ? `${c.blue}${key.padEnd(11)}${c.reset}${value}` : value;
				write(`${left}${right}`);
			}
		}
		write('');
		write(
			`${c.dim}${narrow ? 'Type "help" for commands.' : 'Type "help" for commands, or explore the workspaces.'}${c.reset}`
		);
		write('');
	}

	function run(line: string) {
		const trimmed = line.trim();
		if (trimmed) {
			history = [...history, trimmed];
			historyIndex = history.length;
		}
		const [command, ...args] = trimmed.split(/\s+/);
		switch (command?.toLowerCase()) {
			case undefined:
			case '':
				break;
			case 'help':
				write(
					`${c.mauve}Available commands:${c.reset}`,
					`  ${c.green}help${c.reset}        show this message`,
					`  ${c.green}fastfetch${c.reset}    show system info`,
					`  ${c.green}about${c.reset}       short intro`,
					`  ${c.green}projects${c.reset}    list projects`,
					`  ${c.green}case-studies${c.reset} list case studies`,
					`  ${c.green}contact${c.reset}     email and social links`,
					`  ${c.green}open <slug>${c.reset}  open a project or case study`,
					`  ${c.green}echo <text>${c.reset}  print text`,
					`  ${c.green}date${c.reset}        current date`,
					`  ${c.green}uptime${c.reset}      time since boot`,
					`  ${c.green}clear${c.reset}       clear the screen`
				);
				break;
			case 'fastfetch':
			case 'fetch':
				fastfetch();
				break;
			case 'about':
				write(`${site.name} — ${site.role}.`);
				write('TODO: Add a short bio in src/routes/about/+page.svelte.');
				break;
			case 'projects':
			case 'ls':
				if (projects.length === 0) write('TODO: no projects yet.');
				for (const project of projects) {
					write(`  ${c.mauve}${project.slug}${c.reset}  ${project.title}`);
				}
				write(`${c.dim}See ${resolve('/projects')} or run "open <slug>".${c.reset}`);
				break;
			case 'case-studies':
			case 'studies':
				if (caseStudies.length === 0) write('TODO: no case studies yet.');
				for (const study of caseStudies) {
					write(`  ${c.mauve}${study.slug}${c.reset}  ${study.title}`);
				}
				write(`${c.dim}See ${resolve('/case-studies')} or run "open <slug>".${c.reset}`);
				break;
			case 'contact':
				write(`  ${c.blue}Email${c.reset}    ${site.email}`);
				for (const link of socialLinks) {
					write(`  ${c.blue}${link.label.padEnd(8)}${c.reset}${link.href}`);
				}
				break;
			case 'open': {
				const target = args[0];
				if (!target) {
					write(
						`${c.red}usage:${c.reset} open <slug>  (run "projects" or "case-studies" for slugs)`
					);
					break;
				}
				const project = projects.find((p) => p.slug === target);
				if (project) {
					write(`Opening ${project.title}...`);
					void goto(resolve('/projects/[slug]', { slug: project.slug }));
					break;
				}
				const study = caseStudies.find((s) => s.slug === target);
				if (study) {
					write(`Opening ${study.title}...`);
					void goto(resolve('/case-studies/[slug]', { slug: study.slug }));
					break;
				}
				write(`${c.red}no such page:${c.reset} ${target}`);
				break;
			}
			case 'echo':
				write(args.join(' '));
				break;
			case 'date':
				write(new Date().toString());
				break;
			case 'uptime':
				write(`up ${uptime()}`);
				break;
			case 'whoami':
				write('guest');
				break;
			case 'clear':
				term?.clear();
				break;
			case 'exit':
				write('This is a web terminal — use the Waybar or Dock to switch workspaces.');
				break;
			default:
				write(`${c.red}portfolio-sh:${c.reset} command not found: ${command}`);
				write(`${c.dim}Type "help" for available commands.${c.reset}`);
		}
		printPrompt();
	}

	function handleData(data: string) {
		if (data === '\r') {
			term?.write('\r\n');
			run(input);
			input = '';
			return;
		}
		if (data === '\u007f' || data === '\b') {
			if (input.length > 0) {
				input = input.slice(0, -1);
				term?.write('\b \b');
			}
			return;
		}
		if (data === '\x03') {
			term?.write('^C\r\n');
			input = '';
			printPrompt();
			return;
		}
		if (data === '\x0c') {
			term?.clear();
			printPrompt();
			return;
		}
		if (data === '\x1b[A' || data === '\x1b[B') {
			if (history.length === 0) return;
			const next = Math.max(
				0,
				Math.min(history.length, historyIndex + (data === '\x1b[A' ? -1 : 1))
			);
			if (next === historyIndex) return;
			term?.write('\b \b'.repeat(input.length));
			historyIndex = next;
			input = history[historyIndex] ?? '';
			term?.write(input);
			return;
		}
		if (data.startsWith('\x1b') || [...data].some((ch) => ch.charCodeAt(0) < 32)) return;
		input += data;
		term?.write(data);
	}

	function fit() {
		if (!term || !container) return;
		// Measure xterm's real cell size instead of guessing, so the terminal
		// never overflows its container and its own viewport handles scrolling.
		const screen = term.element?.querySelector<HTMLElement>('.xterm-rows');
		const firstRow = screen?.firstElementChild;
		const cellHeight = firstRow
			? firstRow.getBoundingClientRect().height
			: term.element
				? term.element.clientHeight / term.rows
				: 17;
		const cellWidth = screen && term.cols > 0 ? screen.clientWidth / term.cols : 8;
		if (cellHeight <= 0 || cellWidth <= 0) return;
		const cols = Math.max(24, Math.floor(container.clientWidth / cellWidth));
		const rows = Math.max(8, Math.floor(container.clientHeight / cellHeight));
		term.resize(cols, rows);
	}

	onMount(() => {
		if (!container) return;
		let cancelled = false;

		void import('xterm').then(({ Terminal: TerminalCtor }) => {
			if (cancelled || !container) return;
			term = new TerminalCtor({
				fontFamily:
					"'JetBrains Mono Variable', ui-monospace, SFMono-Regular, Menlo, Consolas, monospace",
				fontSize: 13,
				lineHeight: 1.25,
				cursorBlink: true,
				screenReaderMode: true,
				theme
			});
			term.onData(handleData);
			term.open(container);
			if (fallback) fallback.hidden = true;
			fit();
			fastfetch();
			printPrompt();
			observer = new ResizeObserver(fit);
			observer.observe(container);
		});

		return () => {
			cancelled = true;
			observer?.disconnect();
			const activeTerm = term;
			term = undefined;
			// xterm queues viewport refreshes with requestAnimationFrame; let
			// pending frames flush before disposing so it never reads disposed state.
			setTimeout(() => activeTerm?.dispose(), 100);
		};
	});
</script>

<div class="terminal-shell">
	<pre class="terminal-fallback" bind:this={fallback}>{fallbackText}</pre>
	<div class="terminal-mount" bind:this={container}></div>
</div>

<style>
	.terminal-shell {
		display: flex;
		flex-direction: column;
		height: 28rem;
		padding: 0.75rem;
		overflow: hidden;
		background: var(--bg-window);
		color: var(--ctp-text);
		font-family: var(--font-display);
		font-size: 0.8125rem;
	}

	@media (min-width: 768px) {
		.terminal-shell {
			height: 100%;
		}
	}

	.terminal-fallback {
		margin: 0;
		font-family: inherit;
		font-size: inherit;
		line-height: 1.25;
		white-space: pre-wrap;
	}

	.terminal-mount {
		flex: 1;
		min-height: 0;
		width: 100%;
		overflow: hidden;
	}
</style>
