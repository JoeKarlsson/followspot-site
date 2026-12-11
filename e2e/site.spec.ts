// The built homepage on desktop, Pixel and iPhone: no errors, no sideways scroll, no serious axe findings,
// the metadata a link preview needs, and a demo that plays on its own, loops, and pauses.
import { test, expect, type Page } from '@playwright/test';
import AxeBuilder from '@axe-core/playwright';

const watchErrors = (page: Page) => {
	const errors: string[] = [];
	page.on('pageerror', (e) => errors.push(e.message));
	page.on('console', (m) => { if (m.type() === 'error') errors.push(m.text()); });
	return errors;
};

// Every page type: the home page, and the 404 that any missing path gets
const PAGES = [
	{ path: '/', indexed: true },
	{ path: '/zz-no-such-page/', indexed: false },
];

for (const { path, indexed } of PAGES) {
	test.describe(`${path}`, () => {
		test('loads with no errors, one h1 and no sideways scroll', async ({ page }) => {
			const errors = watchErrors(page);
			const res = await page.goto(path);
			expect(res!.status()).toBe(indexed ? 200 : 404);
			await expect(page.locator('h1')).toHaveCount(1);
			await page.waitForLoadState('networkidle');
			// The 404 response itself is logged as a console error; nothing else may be
			expect(errors.filter((e) => indexed || !/404/.test(e))).toEqual([]);
			expect(await page.evaluate(() => document.documentElement.scrollWidth - innerWidth)).toBeLessThanOrEqual(0);
		});

		test('has no serious or critical axe violations', async ({ page }) => {
			await page.goto(path);
			await page.waitForLoadState('networkidle');
			const { violations } = await new AxeBuilder({ page }).withTags(['wcag2a', 'wcag2aa', 'wcag21aa', 'wcag22aa', 'best-practice']).analyze();
			const bad = violations.filter((v) => v.impact === 'serious' || v.impact === 'critical');
			expect(bad.map((v) => `${v.id}: ${v.nodes.map((n) => n.html).join(' | ')}`)).toEqual([]);
		});

		test('carries a CSP, the metadata a search engine and a link preview need, and new-tab outside links', async ({ page, request }) => {
			await page.goto(path);
			await expect(page.locator('meta[http-equiv="Content-Security-Policy"]')).toHaveAttribute('content', /script-src 'self' https:\/\/plausible\.joekarlsson\.io/);
			await expect(page).toHaveTitle(/\S/);
			expect((await page.locator('meta[name="description"]').getAttribute('content'))!.length).toBeLessThanOrEqual(160);
			await expect(page.locator('meta[name="color-scheme"]')).toHaveAttribute('content', 'only dark');
			await expect(page.locator('meta[name="darkreader-lock"]')).toHaveCount(1);
			if (indexed) {
				await expect(page.locator('link[rel="canonical"]')).toHaveAttribute('href', /^https:\/\//);
				await expect(page.locator('meta[name="robots"]')).toHaveCount(0);
			} else {
				await expect(page.locator('meta[name="robots"]')).toHaveAttribute('content', 'noindex');
				await expect(page.locator('html')).toHaveAttribute('data-page', 'not-found');
			}
			const image = await page.locator('meta[property="og:image"]').getAttribute('content');
			expect((await request.get(new URL(image!).pathname)).status()).toBe(200);
			for (const link of await page.locator('a[href^="http"]:not([href*=".dmg"])').all()) {
				await expect(link).toHaveAttribute('target', '_blank');
				await expect(link).toHaveAttribute('rel', 'noopener noreferrer');
			}
		});
	});
}

test('the sitemap lists exactly the indexed pages, and robots.txt points at it', async ({ request }) => {
	const sitemap = await (await request.get('/sitemap.xml')).text();
	const listed = [...sitemap.matchAll(/<loc>([^<]+)<\/loc>/g)].map((m) => new URL(m[1]).pathname);
	expect(listed).toEqual(PAGES.filter((p) => p.indexed).map((p) => p.path));
	expect(await (await request.get('/robots.txt')).text()).toContain('Sitemap: https://followspot.joekarlsson.com/sitemap.xml');
});

test('opening an FAQ question sends one FAQ Open event naming it', async ({ page }) => {
	// Seen as a person, not a bot, with Plausible stubbed so nothing leaves the machine and the queue stays readable
	await page.addInitScript(() => Object.defineProperty(Navigator.prototype, 'webdriver', { get: () => false }));
	await page.route('https://plausible.joekarlsson.io/**', (route) => route.fulfill({ contentType: 'text/javascript', body: '' }));
	await page.goto('/');
	await page.getByText('Does it need the internet?').click();
	await page.getByText('Does it need the internet?').click();
	const events = await page.evaluate(() => (window as unknown as { plausible: { q: unknown[][] } }).plausible.q.filter(([name]) => name === 'FAQ Open'));
	expect(events).toEqual([['FAQ Open', { props: { question: 'Does it need the internet?' } }]]);
});

test.describe('on the Pixel project only', () => {
	test.skip(({ isMobile, browserName }) => !isMobile || browserName !== 'chromium', 'layout-shift entries are Chromium-only; a phone width is where the headline rewraps');

	test('the hero holds still when Literata arrives late', async ({ page }) => {
		// A slow font lands after first paint, the way it does on a phone network
		await page.route('**/*.woff2', async (route) => {
			await new Promise((resolve) => setTimeout(resolve, 1500));
			await route.continue();
		});
		await page.addInitScript(() => {
			(window as unknown as { shift: number }).shift = 0;
			new PerformanceObserver((list) => {
				for (const entry of list.getEntries() as unknown as { value: number; hadRecentInput: boolean }[]) {
					if (!entry.hadRecentInput) (window as unknown as { shift: number }).shift += entry.value;
				}
			}).observe({ type: 'layout-shift', buffered: true });
		});
		await page.goto('/');
		const hasGeorgia = await page.evaluate(() => {
			const context = document.createElement('canvas').getContext('2d') as CanvasRenderingContext2D;
			const width = (font: string) => ((context.font = font), context.measureText('teleprompter').width);
			return width('40px Georgia, monospace') !== width('40px monospace');
		});
		test.skip(!hasGeorgia, 'the fallback is sized from Georgia, which Linux runners lack');
		await page.waitForFunction(() => document.fonts.check('800 40px Literata') && document.fonts.status === 'loaded');
		// Two frames after the swap, so its layout shift has been reported
		await page.evaluate(() => new Promise((resolve) => requestAnimationFrame(() => requestAnimationFrame(resolve))));
		expect(await page.evaluate(() => (window as unknown as { shift: number }).shift)).toBeLessThan(0.01);
	});
});

test.describe('on the desktop project only', () => {
	test.skip(({ isMobile }) => isMobile, 'sets its own viewport');

	for (const width of [320, 2560]) {
		test(`no sideways scroll at ${width} px`, async ({ page }) => {
			await page.setViewportSize({ width, height: 800 });
			await page.goto('/');
			await page.waitForLoadState('networkidle');
			expect(await page.evaluate(() => document.documentElement.scrollWidth - innerWidth)).toBeLessThanOrEqual(0);
		});
	}

	test('the demo plays on its own to the last word, starts over, and pauses, without changing height', async ({ page }) => {
		const errors = watchErrors(page);
		// The narrowest phone wraps the readout the most, so it's where the frame would grow
		await page.setViewportSize({ width: 320, height: 700 });
		await page.clock.install();
		await page.goto('/');
		const heights = new Set<number>();
		// One word at a time on the fake clock (the demo reads a word every 330 ms), measuring the frame at each
		const lastWordIsNow = () => page.locator('.w').last().evaluate((w) => w.classList.contains('now'));
		while (!(await lastWordIsNow())) {
			heights.add(await page.locator('.frame').evaluate((f) => f.getBoundingClientRect().height));
			await page.clock.runFor(330);
		}
		expect([...heights]).toHaveLength(1);
		// Starting over: after the last word and the 2.5 s hold, the highlight comes back to the first sentence
		await page.clock.runFor(330 + 2_500);
		await expect.poll(() => page.locator('.w.read').count()).toBeLessThan(10);
		await page.getByRole('button', { name: 'Pause' }).click();
		const held = await page.locator('.w.now').textContent();
		await page.clock.runFor(1_000);
		await expect(page.locator('.w.now')).toHaveText(held!);
		expect(errors).toEqual([]);
	});

	test('holds a still mid-script frame and waits for Play when the system asks for less motion', async ({ page }) => {
		await page.emulateMedia({ reducedMotion: 'reduce' });
		await page.clock.install();
		await page.goto('/');
		await expect(page.getByRole('button', { name: 'Play' })).toBeVisible();
		await expect(page.locator('.w.now')).toHaveText('word,');
		await expect(page.locator('[data-why]')).toHaveText('Not in the script, so it waits.');
		await page.clock.runFor(1_000);
		await expect(page.locator('.w.now')).toHaveText('word,');
	});
});
