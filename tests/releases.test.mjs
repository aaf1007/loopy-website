import assert from "node:assert/strict";
import test from "node:test";

import { getLatestRelease, getRecentReleases, getRelease } from "../src/lib/releases.ts";

const base = "https://github.com/aaf1007/loopy/releases";
const preview = {
  tag_name: "preview",
  name: "Loopy Preview · test build",
  published_at: "2026-12-15T12:00:00Z",
  html_url: `${base}/tag/preview`,
  draft: false,
  prerelease: true,
  assets: ["Loopy-Preview-arm64.dmg", "Loopy-Preview-x64.dmg", "preview-mac.yml"].map((name) => ({
    name,
    size: 12345,
    browser_download_url: `${base}/download/preview/${name}?from=fixture`,
  })),
};

function mockRelease(t, release) {
  return t.mock.method(globalThis, "fetch", async () => Response.json(release));
}

test("published Preview uses the build name and GitHub's actual asset URLs", async (t) => {
  const fetch = mockRelease(t, preview);
  const release = await getRelease("tags/preview");
  assert.equal(fetch.mock.calls[0].arguments[0], "https://api.github.com/repos/aaf1007/loopy/releases/tags/preview");
  assert.equal(release.tag, preview.name);
  assert.deepEqual(
    release.assets.map((asset) => asset.url),
    preview.assets.map((asset) => asset.browser_download_url),
  );
});

for (const [reason, changes] of Object.entries({
  draft: { draft: true },
  unpublished: { published_at: null },
  stable: { prerelease: false },
  "wrong tag": { tag_name: "desktop-preview" },
  "missing name": { name: null },
  "missing assets": { assets: [] },
})) {
  test(`rejects Preview with ${reason}`, async (t) => {
    mockRelease(t, { ...preview, ...changes });
    assert.equal(await getRelease("tags/preview"), null);
  });
}

for (const asset of preview.assets) {
  test(`requires a nonempty downloadable ${asset.name}`, async (t) => {
    const others = preview.assets.filter((item) => item !== asset);
    const fetch = mockRelease(t, { ...preview, assets: others });
    assert.equal(await getRelease("tags/preview"), null);
    for (const changes of [{ size: 0 }, { browser_download_url: "" }]) {
      fetch.mock.mockImplementation(async () =>
        Response.json({ ...preview, assets: [...others, { ...asset, ...changes }] }),
      );
      assert.equal(await getRelease("tags/preview"), null);
    }
  });
}

test("missing, rate-limited, malformed and offline responses keep Preview unavailable", async (t) => {
  for (const status of [404, 403, 429, 500, 200]) {
    t.mock.method(globalThis, "fetch", async () => new Response("", { status }));
    assert.equal(await getRelease("tags/preview"), null);
  }
  t.mock.method(globalThis, "fetch", async () => {
    throw new Error("offline");
  });
  assert.equal(await getRelease("tags/preview"), null);
});

test("Stable uses latest and excludes Preview assets, tags and prereleases from downloads and updates", async (t) => {
  const stable = { ...preview, tag_name: "v1.0", prerelease: false };
  const fetch = mockRelease(t, stable);
  const release = await getLatestRelease();
  assert.equal(fetch.mock.calls[0].arguments[0], "https://api.github.com/repos/aaf1007/loopy/releases/latest");
  assert.equal(release.tag, stable.tag_name);
  assert.ok(!release.assets.some((item) => item.name.endsWith(".dmg")));
  fetch.mock.mockImplementation(async () => Response.json(preview));
  assert.equal(await getLatestRelease(), null);
  fetch.mock.mockImplementation(async () =>
    Response.json([stable, preview, { ...preview, prerelease: false }, { ...stable, draft: true }]),
  );
  assert.deepEqual(await getRecentReleases(), [stable]);
});

test("finds Stable updates behind a page of numbered Preview releases", async (t) => {
  const endpoint = "https://api.github.com/repos/aaf1007/loopy/releases?per_page=100";
  const nextPage = `${endpoint}&page=2`;
  const numberedPreviews = Array.from({ length: 100 }, (_, index) => ({
    ...preview,
    tag_name: `0.1.11-preview.20261216.${100 - index}`,
  }));
  const stable = { ...preview, tag_name: "v0.3.0", prerelease: false };

  t.mock.method(globalThis, "fetch", async (url) => {
    if (url === nextPage) return Response.json([stable]);
    assert.equal(url, `${endpoint}&page=1`);
    return Response.json(numberedPreviews, { headers: { Link: `<${nextPage}>; rel="next"` } });
  });

  assert.deepEqual(await getRecentReleases(), [stable]);
});
