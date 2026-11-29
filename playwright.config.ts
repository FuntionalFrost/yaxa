import { defineConfig, devices } from '@playwright/test';

export default defineConfig({
	testDir: './e2e',
	fullyParallel: true,
	forbidOnly: !!process.env.CI,
	retries: process.env.CI ? 1 : 0,
	reporter: process.env.CI
		? [['github'], ['html', { open: 'never' }]]
		: [['list'], ['html', { open: 'never' }]],
	use: {
		baseURL: 'http://127.0.0.1:4173',
		trace: 'on-first-retry'
	},
	projects: [
		{
			name: 'chromium',
			use: { ...devices['Desktop Chrome'] }
		},
		...(process.env.PLAYWRIGHT_ALL_BROWSERS === '1'
			? [
					{
						name: 'firefox',
						use: { ...devices['Desktop Firefox'] }
					},
					{
						name: 'webkit',
						use: { ...devices['Desktop Safari'] }
					}
				]
			: [])
	],
	webServer: {
		command: 'pnpm exec vite preview --host 127.0.0.1 --port 4173 --strictPort',
		url: 'http://127.0.0.1:4173',
		reuseExistingServer: !process.env.CI,
		timeout: 120_000
	}
});
