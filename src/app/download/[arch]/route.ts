import { redirect } from "next/navigation";

import { site } from "@/lib/site";

const REPO = "aaf1007/loopy";

// Release files carry the version in their name, so look up the latest release
// and send the visitor straight to the right installer. Falls back to the releases page.
const builds: Record<string, (name: string) => boolean> = {
  arm64: (n) => n.endsWith("-arm64.dmg"),
  x64: (n) => n.endsWith("-x64.dmg"),
  windows: (n) => n.endsWith("-x64.exe"),
  linux: (n) => n.endsWith("x86_64.AppImage"),
  "linux-arm64": (n) => n.endsWith("arm64.AppImage"),
};

export async function GET(_request: Request, { params }: RouteContext<"/download/[arch]">) {
  const { arch } = await params;
  const match = builds[arch];
  if (!match) redirect(site.releases);

  let url: string | undefined;
  try {
    const response = await fetch(`https://api.github.com/repos/${REPO}/releases/latest`, {
      headers: { Accept: "application/vnd.github+json" },
      next: { revalidate: 600 },
    });
    if (response.ok) {
      const release = (await response.json()) as {
        assets: { name: string; browser_download_url: string }[];
      };
      url = release.assets.find((asset) => match(asset.name))?.browser_download_url;
    }
  } catch {}

  redirect(url ?? site.releases);
}
