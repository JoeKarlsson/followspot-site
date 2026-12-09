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

test('loads with no errors, one h1 and no sideways scroll', async ({ page }) => {
	const errors = watchErrors(page);
	await page.goto('/');
	await expect(page.locator('h1')).toHaveCount(1);
	await page.waitForLoadState('networkidle');
	expect(errors).toEqual([]);
	expect(await page.evaluate(() => document.documentElement.scrollWidth - innerWidth)).toBeLessThanOrEqual(0);
});

test('has no serious or critical axe violations', async ({ page }) => {
	await page.goto('/');
	await page.waitForLoadState('networkidle');
	const { violations } = await new AxeBuilder({ page }).withTags(['wcag2a', 'wcag2aa', 'wcag21aa', 'wcag22aa', 'best-practice']).analyze();
	const bad = violations.filter((v) => v.impact === 'serious' || v.impact === 'critical');
	expect(bad.map((v) => `${v.id}: ${v.nodes.map((n) => n.html).join(' | ')}`)).toEqual([]);
});

test('carries a CSP, a canonical URL and a link-preview card', async ({ page, request }) => {
	await page.goto('/');
	await expect(page.locator('meta[http-equiv="Content-Security-Policy"]')).toHaveAttribute('content', /script-src 'self'/);
	await expect(page.locator('link[rel="canonical"]')).toHaveAttribute('href', /^https:\/\//);
	const image = await page.locator('meta[property="og:image"]').getAttribute('content');
	expect((await request.get(new URL(image!).pathname)).status()).toBe(200);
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
		test.setTimeout(90_000);
		const errors = watchErrors(page);
		// The narrowest phone wraps the readout the most, so it's where the frame would grow
		await page.setViewportSize({ width: 320, height: 700 });
		await page.goto('/');
		const heights = new Set<number>();
		await expect(async () => {
			heights.add(await page.locator('.frame').evaluate((f) => f.getBoundingClientRect().height));
			await expect(page.locator('.w').last()).toHaveClass(/\bnow\b/, { timeout: 200 });
		}).toPass({ timeout: 60_000, intervals: [200] });
		expect([...heights]).toHaveLength(1);
		// Starting over: the highlight comes back to the first sentence
		await expect.poll(() => page.locator('.w.read').count(), { timeout: 6_000 }).toBeLessThan(10);
		await page.getByRole('button', { name: 'Pause' }).click();
		const held = await page.locator('.w.now').textContent();
		await page.waitForTimeout(1_000);
		await expect(page.locator('.w.now')).toHaveText(held!);
		expect(errors).toEqual([]);
	});

	test('holds a still mid-script frame and waits for Play when the system asks for less motion', async ({ page }) => {
		await page.emulateMedia({ reducedMotion: 'reduce' });
		await page.goto('/');
		await expect(page.getByRole('button', { name: 'Play' })).toBeVisible();
		await expect(page.locator('.w.now')).toHaveText('word,');
		await expect(page.locator('[data-why]')).toHaveText('Not in the script, so it waits.');
		await page.waitForTimeout(1_000);
		await expect(page.locator('.w.now')).toHaveText('word,');
	});
});
