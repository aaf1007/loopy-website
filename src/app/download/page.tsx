import type { Metadata } from "next";
import { IconArrowUpRight, IconBrandApple, IconBrandGithub, IconBrandWindows } from "@tabler/icons-react";
import Image from "next/image";
import Link from "next/link";
import { Terminal } from "lucide-react";

import { DownloadRow } from "@/components/download-row";
import { Eyebrow, Frame } from "@/components/grid-frame";
import { PreviewDownloads } from "@/components/preview-downloads";
import { OsDetect } from "@/components/os-detect";
import { SiteNav } from "@/components/site-nav";
import { getLatestRelease, getPreviewRelease } from "@/lib/releases";
import { site } from "@/lib/site";

export const metadata: Metadata = {
  title: "Download Loopy",
  description: "Download Loopy for macOS, Windows and Linux. Free and open source.",
};

type Build = { label: string; kind: string; match: (name: string) => boolean };
type Platform = { id: "mac" | "windows" | "linux"; name: string; icon: React.ReactNode; blurb: string; builds: Build[] };

const platforms: Platform[] = [
  {
    id: "mac",
    name: "macOS",
    icon: <IconBrandApple className="size-5" />,
    blurb: "Apple Silicon and Intel.",
    builds: [
      { label: "Apple Silicon", kind: ".dmg", match: (n) => n.endsWith("-arm64.dmg") },
      { label: "Intel", kind: ".dmg", match: (n) => n.endsWith("-x64.dmg") },
      { label: "Apple Silicon", kind: ".zip", match: (n) => n.endsWith("-arm64.zip") },
      { label: "Intel", kind: ".zip", match: (n) => n.endsWith("-x64.zip") },
    ],
  },
  {
    id: "windows",
    name: "Windows",
    icon: <IconBrandWindows className="size-5" />,
    blurb: "64-bit installer.",
    builds: [{ label: "x64", kind: ".exe", match: (n) => n.endsWith("-x64.exe") }],
  },
  {
    id: "linux",
    name: "Linux",
    icon: <Terminal className="size-5" />,
    blurb: "AppImage or Debian package.",
    builds: [
      { label: "x86_64", kind: ".AppImage", match: (n) => n.endsWith("x86_64.AppImage") },
      { label: "arm64", kind: ".AppImage", match: (n) => n.endsWith("arm64.AppImage") },
      { label: "amd64", kind: ".deb", match: (n) => n.endsWith("-amd64.deb") },
      { label: "arm64", kind: ".deb", match: (n) => n.endsWith("-arm64.deb") },
    ],
  },
];

const formatDate = (iso: string) =>
  new Date(iso).toLocaleDateString("en-US", { month: "long", day: "numeric", year: "numeric", timeZone: "UTC" });

export default async function DownloadPage() {
  const [release, preview] = await Promise.all([getLatestRelease(), getPreviewRelease()]);
  return (
    <>
      <OsDetect />
      <SiteNav />
      <main className="flex-1">
        <section id="stable">
          <Frame>
            <header className="page-sequence grid items-center gap-6 p-6 md:grid-cols-[1fr_minmax(18rem,22rem)] md:gap-10 md:px-10 md:py-12">
              <div>
                <Eyebrow>{release ? `Stable · ${release.tag} · ${formatDate(release.publishedAt)}` : "Stable"}</Eyebrow>
                <h1 className="mt-4 text-3xl font-semibold tracking-tight md:text-4xl">Download Loopy</h1>
                <p className="mt-3 text-navy-soft">Free and open source for macOS, Windows and Linux.</p>
                <div className="mt-4 flex gap-5 text-sm font-medium">
                  <Link href={site.updates} className="inline-flex items-center gap-1 hover:underline">
                    Release notes <IconArrowUpRight className="size-4" />
                  </Link>
                  <a href={site.github} className="inline-flex items-center gap-1.5 hover:underline">
                    <IconBrandGithub className="size-4" /> GitHub
                  </a>
                </div>
              </div>
              <div id={preview ? undefined : "preview"} className="rounded-md border border-orange-500/30 bg-orange-500/5">
                <Link href={site.preview} className="group flex items-center gap-4 rounded-md p-4 transition-colors hover:bg-orange-500/10">
                  <Image src="/brand/mascot.webp" width={82} height={56} loading="eager" unoptimized className="w-16 shrink-0 lg:w-20" alt="" />
                  <span>
                    <span className="block text-lg font-semibold tracking-tight">Loopy Preview</span>
                    <span className="mt-1 block text-sm text-navy-soft">Try new Mac builds before Stable.</span>
                    <span className="mt-3 inline-flex items-center gap-1 text-sm font-medium group-hover:underline">
                      Explore Preview <IconArrowUpRight className="size-4" />
                    </span>
                  </span>
                </Link>
                <div className="border-t border-orange-500/20 px-4 py-3 text-sm text-navy-soft">
                  {preview ? (
                    <a href="#preview" className="font-medium text-navy underline underline-offset-4">Get Preview for Mac ↓</a>
                  ) : "Preview download currently unavailable"}
                </div>
              </div>
            </header>
            <div className="page-sequence grid border-t border-line md:grid-cols-3">
              {platforms.map((platform) => (
                <div
                  key={platform.id}
                  data-platform={platform.id}
                  className="flex flex-col gap-6 border-b border-line p-6 last:border-b-0 md:border-r md:border-b-0 md:px-4 md:py-10 lg:px-10 md:last:border-r-0"
                >
                  <div>
                    <div className="flex flex-wrap items-center gap-2.5 text-lg font-semibold tracking-tight text-navy">
                      {platform.icon}
                      {platform.name}
                      <span className="os-badge hidden rounded-[3px] border border-line px-1.5 py-0.5 font-mono text-[10px] font-medium tracking-[0.12em] text-navy-soft uppercase">
                        Your system
                      </span>
                    </div>
                    <p className="mt-2 text-sm text-navy-soft">{platform.blurb}</p>
                  </div>
                  <div className="flex flex-col gap-2">
                    {platform.builds.map((build, i) => (
                      <DownloadRow
                        key={`${build.label}${build.kind}`}
                        label={build.label}
                        kind={build.kind}
                        asset={release?.assets.find((asset) => build.match(asset.name))}
                        fallback={release?.url ?? site.releases}
                        primary={i === 0}
                      />
                    ))}
                  </div>
                </div>
              ))}
            </div>
            {preview && (
              <section id="preview" className="page-enter grid items-center gap-6 border-t border-line p-6 md:grid-cols-3 md:gap-10 md:p-10">
                <div className="md:col-span-2">
                  <h2 className="text-lg font-semibold tracking-tight">Loopy Preview for macOS</h2>
                  <p className="mt-2 text-sm text-navy-soft">On first launch, start fresh or import project paths and preferences from Stable. Replay the interactive tour from Settings → About → Start tour.</p>
                  <Link className="mt-3 inline-flex items-center gap-1 text-sm font-medium hover:underline" href={`${site.preview}#install`}>
                    Installation guide <IconArrowUpRight className="size-4" />
                  </Link>
                </div>
                <PreviewDownloads release={preview} />
              </section>
            )}
          </Frame>
        </section>
      </main>
    </>
  );
}
