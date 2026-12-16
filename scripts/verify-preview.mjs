// Run after publishing Preview. Pass a local production URL to check a build before deployment.
import assert from "node:assert/strict";
import { chromium } from "playwright-core";

import { getLatestRelease, getRelease, previewInstallers } from "../src/lib/releases.ts";

const baseURL = process.argv[2] ?? "https://www.buildloopy.dev";
const [preview, stable] = await Promise.all([getRelease("tags/preview"), getLatestRelease()]);
assert.ok(preview, "GitHub did not return a complete public Preview release");
assert.ok(stable, "GitHub did not return a Stable release");

async function checkInstaller(asset) {
  assert.ok(asset, "Missing installer");
  const response = await fetch(asset.url, {
    headers: { Range: "bytes=0-1023" },
    signal: AbortSignal.timeout(30000),
  });
  try {
    assert.equal(response.status, 206, asset.name);
    assert.equal(response.headers.get("content-range"), `bytes 0-1023/${asset.size}`);
    assert.equal((await response.arrayBuffer()).byteLength, 1024);
    console.log(asset.name, "download verified");
  } finally {
    if (!response.bodyUsed) await response.body?.cancel();
  }
}

const browser = await chromium.launch({ channel: "chrome" });
try {
  const page = await browser.newPage({ baseURL });
  page.setDefaultTimeout(10000);
  for (const path of ["/preview", "/download"]) {
    const response = await page.goto(path);
    assert.equal(response.status(), 200, path);
    const section = page.locator(path === "/preview" ? "#install" : "#preview");
    await section.getByText(preview.tag, { exact: true }).waitFor();
    for (const { label, name } of previewInstallers) {
      const link = section.getByRole("link", { name: `Loopy Preview for ${label}` });
      await link.click({ trial: true });
      const asset = preview.assets.find((item) => item.name === name);
      assert.equal(await link.getAttribute("href"), asset.url);
      if (path === "/preview") await checkInstaller(asset);
    }
    if (path === "/preview") {
      await page.getByRole("link", { name: "Download Stable", exact: true }).click();
      await page.waitForURL("**/download");
    }
    console.log(path, preview.tag);
  }
  for (const arch of ["arm64", "x64"]) {
    const asset = stable.assets.find((item) => item.name.endsWith(`-${arch}.dmg`));
    assert.ok(asset);
    await page.locator(`[data-platform="mac"] a[href="${asset.url}"]`).click({ trial: true });
    await checkInstaller(asset);
  }
  console.log(baseURL, "Stable", stable.tag);
} finally {
  await browser.close();
}
