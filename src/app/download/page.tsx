import type { Metadata } from "next";
import { IconArrowUpRight, IconBrandApple, IconBrandGithub, IconBrandWindows, IconDownload } from "@tabler/icons-react";
import { Terminal } from "lucide-react";

import { Frame, Rule, SectionHead, btnGhost } from "@/components/grid-frame";
import { Footer2 } from "@/components/footer2";
import { OsDetect } from "@/components/os-detect";
import { SiteNav } from "@/components/site-nav";
import { Button } from "@/components/ui/button";
import { type Release, formatSize, getLatestRelease } from "@/lib/releases";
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

const Row = ({ build, release, primary }: { build: Build; release: Release | null; primary: boolean }) => {
  const asset = release?.assets.find((a) => build.match(a.name));
  const content = (
    <>
      <span className="flex min-w-0 items-baseline gap-2">
        <span className="font-medium">{build.label}</span>
        <span className="font-mono text-xs opacity-60">{build.kind}</span>
      </span>
      <span className="flex shrink-0 items-center gap-2 text-xs opacity-70">
        {asset ? formatSize(asset.size) : null}
        <IconDownload className="size-4" />
      </span>
    </>
  );
  const base = "flex h-11 items-center justify-between gap-3 rounded-[3px] border px-3.5 text-sm transition-colors";
  const style = primary
    ? "border-white/20 bg-black text-white hover:bg-[#262626]"
    : "border-line bg-foreground/5 text-navy hover:bg-foreground/10";
  return (
    <a href={asset?.url ?? release?.url ?? site.releases} className={`${base} ${style}`}>
      {content}
    </a>
  );
};

export default async function DownloadPage() {
  const release = await getLatestRelease();
  return (
    <>
      <OsDetect />
      <SiteNav />
      <main className="flex-1">
        <section>
          <Frame>
            <SectionHead
              eyebrow={release ? `${release.tag} · ${formatDate(release.publishedAt)}` : "Download"}
              title="Download Loopy"
              description="Free and open source, for macOS, Windows and Linux. Loopy is in beta, so expect rough edges and quick updates."
              actions={
                <>
                  <Button asChild variant="ghost" className={btnGhost}>
                    <a href={release?.url ?? site.releases}>
                      Release notes
                      <IconArrowUpRight className="size-4" />
                    </a>
                  </Button>
                  <Button asChild variant="ghost" className={btnGhost}>
                    <a href={site.github}>
                      <IconBrandGithub className="size-4" />
                      GitHub
                    </a>
                  </Button>
                </>
              }
            />
            <div className="grid border-t border-line md:grid-cols-3">
              {platforms.map((platform) => (
                <div
                  key={platform.id}
                  data-platform={platform.id}
                  className="flex flex-col gap-6 border-b border-line p-6 last:border-b-0 md:border-r md:border-b-0 md:p-10 md:last:border-r-0"
                >
                  <div>
                    <div className="flex items-center gap-2.5 text-lg font-semibold tracking-tight text-navy">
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
                      <Row key={`${build.label}${build.kind}`} build={build} release={release} primary={i === 0} />
                    ))}
                  </div>
                </div>
              ))}
            </div>
          </Frame>
        </section>
        <Rule />
        <Footer2 />
      </main>
    </>
  );
}
