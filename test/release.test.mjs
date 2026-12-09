import { test } from 'node:test';
import assert from 'node:assert/strict';
import { pickRelease } from '../src/lib/release.mjs';

const release = {
	tag_name: 'v0.2.0',
	html_url: 'https://github.com/JoeKarlsson/followspot/releases/tag/v0.2.0',
	assets: [
		{ name: 'checksums.txt', size: 120, browser_download_url: 'https://example.test/checksums.txt' },
		{ name: 'Followspot-0.2.0.dmg', size: 2747136, digest: 'sha256:7d209cbd', browser_download_url: 'https://github.com/JoeKarlsson/followspot/releases/download/v0.2.0/Followspot-0.2.0.dmg' },
	],
};

test('picks the .dmg, the version without its v, and the size in MB', () => {
	assert.deepEqual(pickRelease(release), {
		version: '0.2.0',
		url: release.html_url,
		dmgName: 'Followspot-0.2.0.dmg',
		dmgUrl: 'https://github.com/JoeKarlsson/followspot/releases/download/v0.2.0/Followspot-0.2.0.dmg',
		sha256: '7d209cbd',
		dmgMB: '2.7',
	});
});

test('a .dmg without a SHA-256 fails the build instead of printing no checksum', () => {
	const [other, dmg] = release.assets;
	assert.throws(() => pickRelease({ ...release, assets: [other, { ...dmg, digest: undefined }] }), /no SHA-256/);
});

test('a release without a .dmg fails the build instead of linking nowhere', () => {
	assert.throws(() => pickRelease({ ...release, assets: [release.assets[0]] }), /no \.dmg/);
});
