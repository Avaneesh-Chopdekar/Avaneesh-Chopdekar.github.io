# AGENTS.md

Portfolio site for a full stack developer, styled as a riced Hyprland Linux desktop.
Read `docs/SPEC.md` before any work. Track progress in `docs/TASKS.md`.

## Stack

- SvelteKit (Svelte 5 runes), TypeScript strict, adapter-static, everything prerendered
- Tailwind CSS (Vite plugin); design tokens as CSS variables in `src/app.css`
- mdsvex for case studies and projects
- CSS and Svelte transitions. No animation or UI library without asking
- pnpm. Use current stable versions and check official docs when unsure of an API

## Layout

    src/routes/            /, /projects, /projects/[slug], /case-studies, /case-studies/[slug], /about
    src/lib/components/    shell/ (Waybar, Dock, Window, Lockscreen, Toasts), content/
    src/lib/stores/        *.svelte.ts
    src/lib/config/site.ts name, links, workspaces (single source of truth)
    src/content/           projects/*.md, case-studies/*.md

## Commands

`pnpm dev`, `pnpm check`, `pnpm lint`, `pnpm test`, `pnpm build`, `pnpm preview`

## Rules

- One task from `docs/TASKS.md` at a time. State a short plan, then implement.
- A task is done when check, lint and build pass and it works at 360px and 1440px. Then tick it and commit (conventional commits).
- Never invent projects, metrics, employers or testimonials. Use clearly marked `TODO:` placeholders.
- Content must be in the prerendered HTML and readable without JavaScript.
- Semantic HTML, keyboard access, visible focus, respect `prefers-reduced-motion`.
- Animate only `transform` and `opacity`.
- Ask before adding a dependency or changing the stack or routes.
