const REPO = "aaf1007/loopy";

export type ReleaseAsset = { name: string; url: string; size: number };
export type Release = { tag: string; publishedAt: string; url: string; assets: ReleaseAsset[] };

// The latest GitHub release, cached for ten minutes. Null if GitHub can't be reached, so the page
// can fall back to the releases listing instead of failing.
export async function getLatestRelease(): Promise<Release | null> {
  try {
    const response = await fetch(`https://api.github.com/repos/${REPO}/releases/latest`, {
      headers: { Accept: "application/vnd.github+json" },
      next: { revalidate: 600 },
    });
    if (!response.ok) return null;
    const data = (await response.json()) as {
      tag_name: string;
      published_at: string;
      html_url: string;
      assets: { name: string; browser_download_url: string; size: number }[];
    };
    return {
      tag: data.tag_name,
      publishedAt: data.published_at,
      url: data.html_url,
      assets: data.assets.map((a) => ({ name: a.name, url: a.browser_download_url, size: a.size })),
    };
  } catch {
    return null;
  }
}

export const formatSize = (bytes: number) => `${Math.round(bytes / 1_000_000)} MB`;

type PublishedRelease = {
  tag_name: string;
  name: string | null;
  published_at: string;
  html_url: string;
  body: string | null;
  draft: boolean;
  prerelease: boolean;
};

export async function getRecentReleases(): Promise<PublishedRelease[] | null> {
  try {
    const response = await fetch(`https://api.github.com/repos/${REPO}/releases?per_page=20`, {
      headers: { Accept: "application/vnd.github+json" },
      next: { revalidate: 600 },
      signal: AbortSignal.timeout(8000),
    });
    if (!response.ok) return null;
    const releases: PublishedRelease[] = await response.json();
    return releases
      .filter((release) => !release.draft && !release.prerelease)
      .sort((a, b) => b.published_at.localeCompare(a.published_at));
  } catch {
    return null;
  }
}
