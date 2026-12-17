import { cacheLife } from "next/cache.js";

const REPO = "aaf1007/loopy";

export type ReleaseAsset = { name: string; url: string; size: number };
export type Release = { tag: string; publishedAt: string; url: string; assets: ReleaseAsset[] };

export const previewInstallers = [
  { label: "Apple Silicon", name: "Loopy-Preview-arm64.dmg" },
  { label: "Intel", name: "Loopy-Preview-x64.dmg" },
] as const;

// Keep Stable available when the Preview release is missing or being replaced.
export async function getRelease(path: "latest" | "tags/preview"): Promise<Release | null> {
  try {
    const response = await fetch(`https://api.github.com/repos/${REPO}/releases/${path}`, {
      headers: { Accept: "application/vnd.github+json" },
      next: { revalidate: 600 },
      signal: AbortSignal.timeout(8000),
    });
    if (!response.ok) return null;
    const data = (await response.json()) as {
      tag_name: string;
      name: string;
      prerelease: boolean;
      draft: boolean;
      published_at: string;
      html_url: string;
      assets: { name: string; browser_download_url: string; size: number }[];
    };
    const preview = path === "tags/preview";
    if (data.draft !== false || data.prerelease !== preview || !Date.parse(data.published_at)) return null;
    if ((data.tag_name === "preview") !== preview) return null;
    const assets = data.assets
      .filter(
        (asset) => Number.isFinite(asset.size) && asset.size > 0 && asset.browser_download_url?.startsWith("https://"),
      )
      .map(({ name, browser_download_url, size }) => ({ name, url: browser_download_url, size }));
    if (preview) {
      const required = [...previewInstallers.map(({ name }) => name), "preview-mac.yml"];
      if (!data.name?.trim() || !required.every((name) => assets.some((asset) => asset.name === name))) return null;
    }
    return {
      tag: preview ? data.name : data.tag_name,
      publishedAt: data.published_at,
      url: data.html_url,
      assets: preview ? assets : assets.filter((asset) => !asset.name.startsWith("Loopy-Preview-")),
    };
  } catch {
    return null;
  }
}

export const getLatestRelease = () => getRelease("latest");
export async function getPreviewRelease() {
  "use cache";
  cacheLife({ revalidate: 600 });
  return getRelease("tags/preview");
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
    const stableReleases: PublishedRelease[] = [];
    const limit = 20;
    for (let page = 1; stableReleases.length < limit; page += 1) {
      const response = await fetch(`https://api.github.com/repos/${REPO}/releases?per_page=100&page=${page}`, {
        headers: { Accept: "application/vnd.github+json" },
        next: { revalidate: 600 },
        signal: AbortSignal.timeout(8000),
      });
      if (!response.ok) return null;
      const releases: PublishedRelease[] = await response.json();
      stableReleases.push(
        ...releases.filter((release) => !release.draft && !release.prerelease && release.tag_name !== "preview"),
      );
      if (!response.headers.get("link")?.includes('rel="next"')) break;
    }
    return stableReleases.sort((a, b) => b.published_at.localeCompare(a.published_at)).slice(0, limit);
  } catch {
    return null;
  }
}
