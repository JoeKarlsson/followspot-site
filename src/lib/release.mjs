// The latest Followspot release, read from GitHub when the site builds, so the download link and version
// never go stale. A failed lookup fails the build instead of shipping a broken link.

export const REPO = 'JoeKarlsson/followspot';

/** The fields the page needs from a GitHub release; throws if the release has no .dmg. */
export function pickRelease(release) {
	const dmg = release.assets?.find((a) => a.name.endsWith('.dmg'));
	if (!dmg) throw new Error(`Release ${release.tag_name} has no .dmg asset`);
	// GitHub records every asset's SHA-256; the page prints it so people can check the unsigned app
	if (!dmg.digest?.startsWith('sha256:')) throw new Error(`${dmg.name} has no SHA-256 digest`);
	return {
		version: release.tag_name.replace(/^v/, ''),
		url: release.html_url,
		dmgName: dmg.name,
		dmgUrl: dmg.browser_download_url,
		sha256: dmg.digest.slice('sha256:'.length),
		dmgMB: (dmg.size / 1_000_000).toFixed(1),
	};
}

export async function latestRelease() {
	// CI passes its token so the shared runner IPs don't hit the 60-an-hour anonymous limit
	const headers = { Accept: 'application/vnd.github+json', ...(process.env.GITHUB_TOKEN && { Authorization: `Bearer ${process.env.GITHUB_TOKEN}` }) };
	const res = await fetch(`https://api.github.com/repos/${REPO}/releases/latest`, { headers });
	if (!res.ok) throw new Error(`GitHub releases lookup failed: ${res.status} ${await res.text()}`);
	return pickRelease(await res.json());
}
