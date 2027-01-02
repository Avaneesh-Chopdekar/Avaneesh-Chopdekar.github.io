# Portfolio V4

Portfolio site for a full stack developer, styled as a riced Hyprland Linux desktop.

## Testing

- `pnpm test` — unit tests (Vitest, node environment) plus component tests (Vitest browser mode, Chromium).
- `pnpm test:e2e` — Playwright end-to-end tests against the production build (starts `vite build` + `vite preview` via a web server).
- `pnpm check`, `pnpm lint`, `pnpm build` — type check, lint/format check, and production build.

Playwright/Chromium must be installed once:

```sh
pnpm exec playwright install --with-deps chromium
```
