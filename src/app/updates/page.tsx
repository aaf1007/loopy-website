import type { Metadata } from "next";
import Link from "next/link";
import { IconArrowUpRight, IconDownload } from "@tabler/icons-react";

import { Frame, SectionHead, btnGhost, btnSolid } from "@/components/grid-frame";
import { SiteNav } from "@/components/site-nav";
import { Button } from "@/components/ui/button";
import { getRecentReleases } from "@/lib/releases";
import { site } from "@/lib/site";

export const metadata: Metadata = {
  title: "Loopy Updates",
  description: "New features, improvements and fixes in each Loopy release.",
};

const highlights: Record<string, { title: string; changes: string[] }> = {
  "v0.4.0": {
    title: "Profiles, Bots and a home for your workflows",
    changes: [
      "Switch between groups of projects without losing your current chat.",
      "Create bots with their own instructions, memory and connectors.",
      "Follow agents working in separate worktrees from the sidebar.",
      "Design workflows on a visual canvas. Turn on Workflows in Labs to run them.",
      "Edit code in File view, with review comments that stay with the lines they’re about.",
    ],
  },
  "v0.3.0": {
    title: "Edit files right in the diff",
    changes: [
      "Select the pencil in Changes, switch to File for context, then return to Diff to review your saved edit.",
      "Open Work from a project to see which threads need your attention.",
      "Check Loopy from the macOS menu bar.",
    ],
  },
  "v0.2.1": {
    title: "A guided tour of your workspace",
    changes: [
      "Start with a new welcome screen and a walkthrough of the workspace.",
      "Adjust the speed of the dither animation at the top of the window.",
      "Picture-in-picture tabs no longer show through the sidebar.",
    ],
  },
  "v0.2.0": {
    title: "A project-first sidebar and two new platforms",
    changes: [
      "Download Loopy for Windows and Linux alongside macOS.",
      "Threads now appear under their projects by default. Each row shows the provider and whether the agent is working, done or waiting for input.",
      "Try the Otter, Bitmap and Carbon themes, or add dithered light to any theme.",
      "Zoom in 10% steps and see the current zoom level as you go.",
    ],
  },
  "v0.1.12": {
    title: "Jump to the thread that needs you",
    changes: ["Go straight to a thread waiting for input. Look for the new ribbon L on Loopy’s app icons."],
  },
  "v0.1.11": {
    title: "Loopy arrives on Mac",
    changes: ["The first Loopy build is available for Macs with Apple silicon."],
  },
};

// Preview the opening notes or GitHub's generated list of changes.
function previewNotes(body: string | null) {
  return (body ?? "")
    .split(/\r?\n/)
    .map((line) => line.trim())
    .filter((line) => line && !/^(#|\*\*Full Changelog|<!--|!\[)/i.test(line))
    .slice(0, 5)
    .map((line) => line
      .replace(/^[-*+]\s+/, "")
      .replace(/^(feat|fix|chore|ci|docs|refactor)(\([^)]+\))?:\s*/i, "")
      .replace(/ by @\S+ in https:\/\/github\.com\/\S+$/, "")
      .replace(/\[([^\]]+)\]\([^)]+\)/g, "$1")
      .replace(/\*\*|`/g, ""));
}

export default async function UpdatesPage() {
  const releases = await getRecentReleases();
  return (
    <>
      <SiteNav />
      <main className="flex-1">
        <Frame className="page-sequence">
          <SectionHead
            heading="h1"
            eyebrow="Release notes"
            title="What’s new in Loopy"
            actions={
              <>
                <Button asChild className={`${btnSolid} dark:bg-white dark:text-black dark:hover:bg-neutral-200`}>
                  <Link href={site.downloads}><IconDownload className="size-4" />Download Stable</Link>
                </Button>
                <Button asChild variant="ghost" className={btnGhost}>
                  <Link href={site.preview}>Explore Preview <IconArrowUpRight className="size-4" /></Link>
                </Button>
              </>
            }
          />
          {releases?.map((release, index) => {
            const tag = release.tag_name;
            const summary = highlights[tag];
            const changes = summary?.changes ?? previewNotes(release.body);
            return (
              <article key={tag} id={tag} className="grid gap-5 border-t border-line p-6 md:grid-cols-[1fr_3fr] md:p-10">
                <div className="flex flex-wrap items-center gap-3 md:block">
                  <div className="flex items-center gap-3 font-mono text-sm text-navy">
                    {tag}
                    {index === 0 && <span className="rounded-[3px] border border-line px-1.5 py-0.5 text-[10px] tracking-widest uppercase">Latest</span>}
                  </div>
                  <time dateTime={release.published_at} className="block text-sm text-navy-soft md:mt-2">
                    {new Date(release.published_at).toLocaleDateString("en-US", { dateStyle: "long", timeZone: "UTC" })}
                  </time>
                </div>
                <div className="max-w-2xl wrap-anywhere">
                  <h2 className="text-xl font-semibold tracking-tight text-navy md:text-2xl">
                    {summary?.title ?? (release.name || `Loopy ${tag}`)}
                  </h2>
                  {changes.length > 0 && (
                    <ul className="mt-4 list-disc space-y-2 pl-5 leading-relaxed text-navy-soft marker:text-faint">
                      {changes.map((change, i) => <li key={i}>{change}</li>)}
                    </ul>
                  )}
                  <a href={release.html_url} className="mt-5 inline-flex transition-colors hover:text-navy-soft items-center gap-1 text-sm font-medium text-navy hover:underline">
                    Full release notes <IconArrowUpRight className="size-4" />
                  </a>
                </div>
              </article>
            );
          })}
          <div className="border-t border-line p-6 text-center text-sm text-navy-soft">
            {!releases && <p className="mb-2">We couldn’t load the latest updates.</p>}
            {releases?.length === 0 && <p className="mb-2">No releases yet.</p>}
            <a className="underline underline-offset-4 hover:text-navy" href={site.releases}>All releases on GitHub</a>
          </div>
        </Frame>
      </main>
    </>
  );
}
