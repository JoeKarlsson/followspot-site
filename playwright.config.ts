import { defineConfig, devices } from '@playwright/test';

// Tests run against the built site (`npm run build` first). Its own port, and never a server that's already
// running: other projects' Astro servers sit on nearby ports, and reusing one would test the wrong site.
const port = Number(process.env.PORT ?? 4677);

export default defineConfig({
	testDir: './e2e',
	fullyParallel: true,
	forbidOnly: !!process.env.CI,
	reporter: process.env.CI ? 'github' : 'list',
	use: {
		baseURL: `http://localhost:${port}`,
		trace: 'retain-on-failure',
		launchOptions: process.env.CHROME ? { executablePath: process.env.CHROME } : {},
	},
	projects: [
		{ name: 'desktop', use: { ...devices['Desktop Chrome'] } },
		{ name: 'pixel', use: { ...devices['Pixel 7'] } },
		// WebKit can't use a custom Chromium path, so locally it needs `npx playwright install webkit`
		{ name: 'iphone', use: { ...devices['iPhone 15'], launchOptions: {} } },
	],
	webServer: {
		command: `npm run preview -- --port ${port} --ignore-lock`,
		url: `http://localhost:${port}`,
		reuseExistingServer: false,
		timeout: 60_000,
	},
});
