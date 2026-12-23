import { ArrowDown, Download } from "lucide-react";
import Image from "next/image";
import Link from "next/link";

import { Frame, Rule, btnSolid } from "@/components/grid-frame";
import { PreviewDownloads } from "@/components/preview-downloads";
import { SiteNav } from "@/components/site-nav";
import { Button } from "@/components/ui/button";
import { getPreviewRelease } from "@/lib/releases";
import { site } from "@/lib/site";
import { DemoPlayer } from "./demo-controls";
import { DemoLink } from "./demo-link";
import { demos } from "./demos";
import "./preview.css";

export default async function PreviewLayout({ children }: { children: React.ReactNode }) {
  const release = await getPreviewRelease();
  return (
    <>
      <SiteNav />
      <main className="flex-1">
        <Frame>
          <header className="preview-intro relative isolate overflow-hidden px-5 py-8 sm:px-10 sm:py-10">
            <div
              aria-hidden
              className="absolute inset-y-0 right-0 -z-10 hidden w-[45%] bg-[url('/preview/golden-hour.svg')] bg-cover bg-right mask-l-from-40% md:block"
            />
            <Image
              src="/brand/mascot.webp"
              width={480}
              height={330}
              alt=""
              unoptimized
              className="absolute top-7 right-4 w-[18%] max-w-44 sm:top-1/2 sm:right-[6%] sm:-translate-y-1/2"
            />
            <h1 className="text-[clamp(1.65rem,7vw,3rem)] leading-tight font-semibold tracking-tight">Loopy Preview</h1>
            <p className="mt-3 max-w-xs text-base leading-snug text-balance text-navy-soft sm:max-w-sm sm:text-lg lg:max-w-lg">
              Try new Mac builds before they reach Stable.
            </p>
            <div className="mt-5 flex flex-wrap items-center gap-x-4 gap-y-1">
              <Button asChild className={`${btnSolid} dark:bg-white dark:text-black dark:hover:bg-neutral-200`}>
                <Link href={site.downloads}>
                  <Download /> Download Stable
                </Link>
              </Button>
              <a
                href="#install"
                className="inline-flex min-h-10 items-center gap-1.5 text-sm font-medium underline-offset-4 hover:underline"
              >
                {release ? "Get Preview for Mac" : "Preview download unavailable"} <ArrowDown className="size-4" />
              </a>
            </div>
          </header>
          <nav aria-label="Feature demos" className="grid grid-cols-2 border-y border-line sm:grid-cols-4">
            {demos.map((item) => (
              <DemoLink key={item.id} id={item.id} defaultId={demos[0].id}>
                <item.icon className="hidden size-5 shrink-0 group-aria-[current=page]:text-[#af5019] min-[840px]:block dark:group-aria-[current=page]:text-orange-300" />
                <span className="text-center text-sm font-medium min-[840px]:text-left">
                  {item.title}
                  <span className="mt-0.5 block text-xs font-normal text-navy-soft">{item.status}</span>
                </span>
              </DemoLink>
            ))}
          </nav>
          {children}
        </Frame>
        <Rule />
        <Frame>
          <section id="install" className="grid items-center gap-6 p-6 md:grid-cols-3 md:gap-10 md:p-10">
            <div className="md:col-span-2">
              <h2 className="text-2xl font-semibold tracking-tight">Preview for macOS</h2>
              <p className="mt-2 max-w-xl leading-relaxed text-navy-soft">
                Choose Apple Silicon for an M-series Mac or Intel for an Intel processor. Check the Apple menu → About
                This Mac if you’re unsure.
              </p>
            </div>
            <PreviewDownloads release={release} />
          </section>
          <section className="grid items-center gap-8 border-t border-line p-6 md:grid-cols-2 md:p-10">
            <div>
              <h2 className="text-2xl font-semibold tracking-tight">Installing Preview</h2>
              <ol className="mt-4 list-decimal space-y-3 pl-5 leading-relaxed text-navy-soft">
                <li>Open the DMG and drag Loopy (Preview) into Applications alongside Loopy (Beta).</li>
                <li>
                  On first launch, start fresh or choose Import from Stable to copy project paths and selected display
                  and editing preferences. Preview keeps separate app data and worktrees. Threads and credentials aren’t imported.
                  Opening the same checkout still edits the same files.
                </li>
                <li>
                  Replay the interactive tour from Settings → About → Start tour. You can also choose Explore Loopy
                  Preview on Welcome or in the command palette. Each new edition opens once and you can skip it.
                </li>
                <li>
                  With automatic updates enabled, Preview downloads new builds separately from Stable. You choose
                  when to restart.
                </li>
              </ol>
            </div>
            <div>
              <DemoPlayer
                demo={{
                  id: "preview-guide",
                  title: "Interactive tour",
                  caption: "Preview build · Interactive tour",
                  duration: "0:45",
                  aspectRatio: "1184 / 672",
                }}
              />
              <p className="mt-3 text-sm leading-relaxed text-navy-soft">
                Open a sample thread, edit a shipping rule and connect a review loop in Workflows.
                The tour never sends the prompt or changes your files.{" "}
                <a href="/preview/preview-guide.webp" className="underline underline-offset-4">
                  View the tour screenshot
                  <span className="sr-only"> showing Shipping rule highlighted under Free shipping in the sidebar</span>
                </a>
              </p>
            </div>
          </section>
          <p className="border-t border-line px-6 py-6 text-sm leading-relaxed text-navy-soft md:px-10">
            <a className="font-medium text-navy underline underline-offset-4" href={site.issues}>
              Report a problem on GitHub
            </a>{" "}
            with your build name and steps to reproduce it. Leave out private data.
          </p>
        </Frame>
      </main>
    </>
  );
}
