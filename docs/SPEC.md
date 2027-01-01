# Spec

## Goal

A visitor reaches projects or the resume within one click and sees an experienced developer.
Fast, real website first; Hyprland styling second.

## Workspaces (each a real URL)

1 `/` home, 2 `/projects`, 3 `/case-studies`, 4 `/about` (with contact)

## Shell

- **Waybar (top):** workspace buttons (links), page title, clock (client only, fixed width to avoid layout shift).
- **Dock (bottom):** GitHub, LinkedIn, email (copies address), resume PDF.
- **Windows:** tiled grid with title bar, gaps, accent border on focus/hover. Open animation about 200ms.
- **Keys:** 1-4 switch workspaces. Ignore when a modifier is held or focus is in a field.
- **Toasts:** only for real events (email copied, resume download started). `aria-live="polite"`.

## Lockscreen

- Overlay on top of the rendered page from first paint, about 3s total, auto-typed dots (8+, no real
  input field).
- Shown once per session (sessionStorage), on `/` only.
- Skippable by click, tap or any key.
- Not shown without JS or with reduced motion. Hidden by default; an inline script in `app.html` enables it before first paint.

## Mobile (<768px)

One full-width window per row, normal scrolling. Dock becomes bottom navigation with workspace links and a links menu. Safe-area insets. Touch targets at least 44px.

## Theme

Dark, Catppuccin Mocha-like palette, one accent. Monospace for chrome and headings, readable sans for long text. Self-host fonts.

## Case study template

Frontmatter: title, summary, date, role, stack, links, draft.
Sections: Problem, Constraints, Options considered, Decision, What broke, Result.
Drafts are excluded from production builds.

## SEO and performance

Per-page title, description, canonical and Open Graph image; sitemap.xml; robots.txt; Person JSON-LD; custom 404.
Targets: Lighthouse 95+ on mobile in all four categories, LCP < 2s, CLS < 0.05.

## Out of scope

Draggable windows, working terminal, CMS, blog, analytics, theme switcher.
