// Checks every outside link in dist/ (run after `npm run build`). Sites that rate-limit scripts (429) or are briefly
// down (503) are reported as unverified, not broken. Exits 1 if any link is broken.
import { readdirSync, readFileSync } from 'node:fs';
import { join } from 'node:path';

const DIST = new URL('../dist/', import.meta.url).pathname;
const OWN_HOST = 'followspot.joekarlsson.com';
const TRY_LATER = new Set([429, 503]);

const pages = readdirSync(DIST, { recursive: true }).filter((p) => p.endsWith('.html'));
const links = new Map(); // url -> first page that links it
for (const page of pages) {
	for (const [, href] of readFileSync(join(DIST, page), 'utf8').matchAll(/<a\b[^>]*href="(https?:\/\/[^"]+)"/g)) {
		const url = href.replace(/&amp;/g, '&');
		if (new URL(url).hostname !== OWN_HOST && !links.has(url)) links.set(url, page);
	}
}

async function check(url) {
	for (const method of ['HEAD', 'GET']) {
		try {
			const res = await fetch(url, { method, redirect: 'follow', signal: AbortSignal.timeout(15_000), headers: { 'User-Agent': 'Followspot site link check' } });
			if (res.ok) return { ok: true };
			if (method === 'GET') return { ok: false, status: res.status };
		} catch (err) {
			if (method === 'GET') return { ok: false, status: err.name };
		}
	}
}

const broken = [];
const unverified = [];
await Promise.all(
	[...links].map(async ([url, page]) => {
		const result = await check(url);
		if (result.ok) return;
		(TRY_LATER.has(result.status) ? unverified : broken).push(`${url} (${result.status}) on /${page}`);
	}),
);

console.log(`Checked ${links.size} outside links`);
if (unverified.length) console.log(`Couldn't verify ${unverified.length}, rate-limited or down:\n  ${unverified.join('\n  ')}`);
if (broken.length) {
	console.error(`Broken (${broken.length}):\n  ${broken.join('\n  ')}`);
	process.exit(1);
}
