import { test } from 'node:test';
import assert from 'node:assert/strict';
import { pickRelease } from '../src/lib/release.mjs';

const release = {
	tag_name: 'v0.2.0',
	html_url: 'https://github.com/JoeKarlsson/followspot/releases/tag/v0.2.0',
	assets: [
		{ name: 'checksums.txt', size: 120, browser_download_url: 'https://example.test/checksums.txt' },
		{ name: 'Followspot-0.2.0.dmg', size: 2747136, browser_download_url: 'https://github.com/JoeKarlsson/followspot/releases/download/v0.2.0/Followspot-0.2.0.dmg' },
	],
};

test('picks the .dmg, the version without its v, and the size in MB', () => {
	assert.deepEqual(pickRelease(release), {
		version: '0.2.0',
		url: release.html_url,
		dmgUrl: 'https://github.com/JoeKarlsson/followspot/releases/download/v0.2.0/Followspot-0.2.0.dmg',
		dmgMB: '2.7',
	});
});

test('a release without a .dmg fails the build instead of linking nowhere', () => {
	assert.throws(() => pickRelease({ ...release, assets: [release.assets[0]] }), /no \.dmg/);
});
