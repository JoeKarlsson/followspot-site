// The latest Followspot release, read from GitHub when the site builds, so the download link and version
// never go stale. A failed lookup fails the build instead of shipping a broken link.

export const REPO = 'JoeKarlsson/followspot';

/** The fields the page needs from a GitHub release; throws if the release has no .dmg. */
export function pickRelease(release) {
	const dmg = release.assets?.find((a) => a.name.endsWith('.dmg'));
	if (!dmg) throw new Error(`Release ${release.tag_name} has no .dmg asset`);
	return {
		version: release.tag_name.replace(/^v/, ''),
		url: release.html_url,
		dmgUrl: dmg.browser_download_url,
		dmgMB: (dmg.size / 1_000_000).toFixed(1),
	};
}

let lookup;

/** One lookup per build, shared by every page and the layout. */
export function latestRelease() {
	lookup ??= (async () => {
		// CI passes its token so the shared runner IPs don't hit the 60-an-hour anonymous limit
		const headers = { Accept: 'application/vnd.github+json', ...(process.env.GITHUB_TOKEN && { Authorization: `Bearer ${process.env.GITHUB_TOKEN}` }) };
		const res = await fetch(`https://api.github.com/repos/${REPO}/releases/latest`, { headers });
		if (!res.ok) throw new Error(`GitHub releases lookup failed: ${res.status} ${await res.text()}`);
		return pickRelease(await res.json());
	})();
	return lookup;
}
