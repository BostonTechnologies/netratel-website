import assert from 'node:assert/strict';
import { fetchStableRelease, parseStableRelease, releaseAsset, LATEST_RELEASE_API } from '../src/lib/releases.mjs';

const stable = {
  tag_name: 'v2.4.0', draft: false, prerelease: false,
  published_at: '2026-01-01T00:00:00Z',
  html_url: 'https://github.com/BostonTechnologies/netratel/releases/tag/v2.4.0',
  assets: [{ name: 'netratel-compose-2.4.0.tar.gz', state: 'uploaded',
    browser_download_url: 'https://github.com/BostonTechnologies/netratel/releases/download/v2.4.0/netratel-compose-2.4.0.tar.gz' }],
};

const release = await fetchStableRelease(async (url, options) => {
  assert.equal(url, LATEST_RELEASE_API);
  assert.equal(options.cache, 'no-cache');
  assert.ok(options.signal);
  return { ok: true, json: async () => stable };
});
assert.equal(release.tag, 'v2.4.0');
assert.equal(release.url, stable.html_url);
assert.equal(releaseAsset(release, 'netratel-compose-{version}.tar.gz'), stable.assets[0].browser_download_url);
assert.equal(releaseAsset(release, 'missing-{version}.zip'), undefined);
for (const invalid of [
  { ...stable, prerelease: true },
  { ...stable, draft: true },
  { ...stable, published_at: null },
  { ...stable, tag_name: 'v2.5.0-beta.1' },
  { ...stable, tag_name: 'v2.5.0-rc.1' },
  { ...stable, html_url: 'https://example.com/releases/tag/v2.4.0' },
  { ...stable, html_url: 'https://github.com/another/project/releases/tag/v2.4.0' },
]) assert.throws(() => parseStableRelease(invalid));
assert.deepEqual(parseStableRelease({ ...stable, assets: [{ ...stable.assets[0], browser_download_url: 'https://example.com/download' }] }).assets, []);
await assert.rejects(fetchStableRelease(async () => ({ ok: false, status: 403 })));
await assert.rejects(fetchStableRelease(async () => { throw new Error('Offline'); }));
console.log('Stable release selection, prerelease exclusion, exact asset links and failure handling passed.');
