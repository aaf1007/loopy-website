import { redirect } from "next/navigation";

import { site } from "@/lib/site";

const REPO = "aaf1007/loopy";

// Release files carry the version in their name, so look up the latest release
// and send the visitor straight to its .dmg. Falls back to the releases page.
export async function GET(_request: Request, { params }: RouteContext<"/download/[arch]">) {
  const { arch } = await params;
  if (arch !== "arm64" && arch !== "x64") redirect(site.releases);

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
      url = release.assets.find((asset) => asset.name.endsWith(`-${arch}.dmg`))?.browser_download_url;
    }
  } catch {}

  redirect(url ?? site.releases);
}
