import { redirect } from "next/navigation";

import { getLatestRelease } from "@/lib/releases";
import { site } from "@/lib/site";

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

  const release = await getLatestRelease();
  redirect(release?.assets.find((asset) => match(asset.name))?.url ?? site.releases);
}
