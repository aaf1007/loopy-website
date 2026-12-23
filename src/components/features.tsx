
import { Frame, SectionHead, btnGhost, btnSolid } from "@/components/grid-frame";
import { Reveal } from "@/components/reveal";
import { Button } from "@/components/ui/button";
import { AppView } from "@/components/app-view";
import { DownloadLink } from "@/components/download-link";
import { agents, site } from "@/lib/site";

const AgentsGrid = () => (
  <div className="grid grid-cols-3 gap-px overflow-hidden rounded-[3px] bg-line ring-1 ring-line">
    {agents.map((agent) => (
      <div key={agent.name} className="flex flex-col items-center justify-center gap-2 bg-surface py-5 text-xs font-medium text-navy-soft">
        <span
          aria-hidden
          className="size-5 bg-current"
          style={{
            maskImage: `url(${agent.logo})`,
            maskSize: "contain",
            maskRepeat: "no-repeat",
            maskPosition: "center",
          }}
        />
        {agent.name}
      </div>
    ))}
  </div>
);

const Cell = ({ title, description, children }: { title: string; description: string; children: React.ReactNode }) => (
  <div className="flex h-full flex-col gap-8 p-6 md:p-10">
    <div>
      <h3 className="text-lg font-semibold tracking-tight text-navy">{title}</h3>
      <p className="mt-2 max-w-sm leading-snug text-navy-soft">{description}</p>
    </div>
    <div className="mt-auto">{children}</div>
  </div>
);

const Features = () => (
  <section id="features" className="scroll-mt-8">
    <Frame>
      <Reveal>
        <SectionHead
          eyebrow="Features"
          title="Every agent, at a glance"
          description="Stop juggling terminal tabs. Loopy keeps every thread, project and agent in one quiet window."
          actions={
            <>
              <Button asChild variant="ghost" className={btnGhost}>
                <a href={site.github}>View on GitHub</a>
              </Button>
              <Button asChild className={btnSolid}>
                <DownloadLink icon>Download</DownloadLink>
              </Button>
            </>
          }
        />
      </Reveal>

      <Reveal className="border-t border-line">
        <div className="grid md:grid-cols-[5fr_7fr]">
          <div className="flex flex-col justify-center p-6 md:border-r md:border-line md:p-10">
            <h3 className="text-lg font-semibold tracking-tight text-navy">Every project, one sidebar</h3>
            <p className="mt-2 max-w-sm leading-snug text-navy-soft">
              Threads from all your repos in one list, grouped by project. When a thread puts agents to work in their
              own worktrees, each one shows up under it with its branch and status.
            </p>
          </div>
          <div className="border-t border-line bg-surface p-6 md:border-t-0 md:p-10">
            <AppView view="thread" x={0} y={96} w={700} h={390} label="Loopy sidebar listing bots, projects and threads, with two worktree agents under one thread" />
          </div>
        </div>
      </Reveal>

      <div className="grid border-t border-line md:grid-cols-3">
        {[
          {
            title: "See who needs you",
            description: "A dot shows which agents are working, done, or waiting on your answer.",
            visual: <AppView view="approval" x={482} y={196} w={346} h={126} label="A command waiting for approval, with Decline and Approve" />,
          },
          {
            title: "Worktrees that keep your work",
            description: "Give each thread its own Git worktree. Loopy won't delete one that still has unsaved changes.",
            visual: <AppView view="worktree" x={484} y={540} w={360} h={182} label="Workspace menu offering the current checkout or a new worktree" />,
          },
          {
            title: "Bring your own agents",
            description: "Sign in to Claude Code, Codex, Cursor and more with the plans you already have.",
            visual: <AgentsGrid />,
          },
        ].map((item, i) => (
          <Reveal
            key={item.title}
            index={i}
            className="border-b border-line last:border-b-0 md:border-b-0 md:border-r md:last:border-r-0"
          >
            <Cell title={item.title} description={item.description}>
              {item.visual}
            </Cell>
          </Reveal>
        ))}
      </div>

      <Reveal className="border-t border-line">
        <div className="grid md:grid-cols-[5fr_7fr]">
          <div className="flex flex-col justify-center p-6 md:border-r md:border-line md:p-10">
            <h3 className="flex items-center gap-2.5 text-lg font-semibold tracking-tight text-navy">
              Workflows you can see
              <span className="rounded-[3px] border border-line px-1.5 py-0.5 font-mono text-[10px] font-medium tracking-widest text-navy-soft uppercase">
                Labs
              </span>
            </h3>
            <p className="mt-2 max-w-sm leading-snug text-navy-soft">
              Lay out agents, approvals and the routes between them on a canvas, then save it for next time.
            </p>
            <p className="mt-4 max-w-sm text-sm leading-snug text-navy-soft">
              Anyone can design and save a workflow. Running one is a Labs feature, off by default. Turn it on in
              Settings → Labs → Workflows.
            </p>
          </div>
          <div className="border-t border-line bg-surface p-6 md:border-t-0 md:p-10">
            <AppView view="workflow" x={460} y={270} w={690} h={490} label="A workflow canvas: draft a plan, review it, then implement it or send it back for changes" />
          </div>
        </div>
      </Reveal>

      <div className="grid border-t border-line md:grid-cols-2">
        {[
          {
            title: "Profiles for each kind of work",
            description: "Group projects into profiles and switch between them from the bottom of the sidebar.",
            visual: <AppView view="profiles" x={0} y={616} w={540} h={274} label="Profile switcher with Client work and Side projects" />,
          },
          {
            title: "Bots that know their job",
            description: "Give a bot a name, standing instructions and notes to remember. You review each memory it suggests before it's saved.",
            visual: <AppView view="bots" x={440} y={124} w={560} h={284} label="Settings for a bot named Jira Scout, with its otter avatar" />,
          },
        ].map((item, i) => (
          <Reveal
            key={item.title}
            index={i}
            className="border-b border-line last:border-b-0 md:border-b-0 md:border-r md:last:border-r-0"
          >
            <Cell title={item.title} description={item.description}>
              {item.visual}
            </Cell>
          </Reveal>
        ))}
      </div>
    </Frame>
  </section>
);

export { Features };
