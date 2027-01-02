import { defineConfig } from '@playwright/test';

export default defineConfig({
	testDir: './e2e',
	webServer: {
		command: 'pnpm build && pnpm preview',
		url: 'http://localhost:4173',
		reuseExistingServer: true,
		timeout: 180_000
	},
	use: {
		baseURL: 'http://localhost:4173'
	}
});
