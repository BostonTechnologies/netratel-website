export const REPOSITORY = 'BostonTechnologies/netratel';
export const RELEASES_URL = `https://github.com/${REPOSITORY}/releases`;
export const LATEST_RELEASE_URL = `${RELEASES_URL}/latest`;
export const LATEST_RELEASE_API = `https://api.github.com/repos/${REPOSITORY}/releases/latest`;

// GitHub's latest endpoint excludes drafts and prereleases. Also check the tag
// so an accidentally unflagged beta cannot appear as the stable release.
export function parseStableRelease(value) {
  if (!value || value.draft !== false || value.prerelease !== false ||
      typeof value.tag_name !== 'string' ||
      !/^v?\d+\.\d+\.\d+(?:\+[\w.-]+)?$/.test(value.tag_name) ||
      !Number.isFinite(Date.parse(value.published_at))) {
    throw new Error('GitHub did not return a published stable release.');
  }

  const tag = value.tag_name;
  const url = new URL(value.html_url);
  if (url.origin !== 'https://github.com' || url.username || url.password ||
      decodeURIComponent(url.pathname) !== `/${REPOSITORY}/releases/tag/${tag}` ||
      url.search || url.hash) {
    throw new Error('The release link does not belong to NetRatel.');
  }

  const assets = (Array.isArray(value.assets) ? value.assets : []).flatMap((asset) => {
    if (asset.state !== 'uploaded' || typeof asset.name !== 'string') return [];
    try {
      const download = new URL(asset.browser_download_url);
      if (download.origin !== 'https://github.com' || download.username || download.password ||
          decodeURIComponent(download.pathname) !== `/${REPOSITORY}/releases/download/${tag}/${asset.name}` ||
          download.search || download.hash) return [];
      return [{ name: asset.name, url: download.href }];
    } catch { return []; }
  });
  return { tag, version: tag.replace(/^v/, ''), url: url.href, assets };
}

export async function fetchStableRelease(fetcher = fetch) {
  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), 8000);
  try {
    const response = await fetcher(LATEST_RELEASE_API, {
      headers: { Accept: 'application/vnd.github+json' },
      cache: 'no-cache',
      signal: controller.signal,
    });
    if (!response.ok) throw new Error(`GitHub returned HTTP ${response.status}.`);
    return parseStableRelease(await response.json());
  } finally { clearTimeout(timeout); }
}

export function releaseAsset(release, template) {
  const name = template.replace('{version}', release.version);
  return release.assets.find((asset) => asset.name === name)?.url;
}
