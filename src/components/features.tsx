import { BentoGrid, BentoGridItem } from "@/components/ui/bento-grid";
import { agents } from "@/lib/site";

// Shows one region of a 1440x900 app screenshot, in the current theme.
const SHOT_W = 1440;
const Crop = ({ name, x, y, w, h }: { name: string; x: number; y: number; w: number; h: number }) => {
  const style = { width: `${(SHOT_W / w) * 100}%`, left: `-${(x / w) * 100}%`, top: `-${(y / h) * 100}%` };
  return (
    <div className="flex min-h-40 flex-1 items-center justify-center overflow-hidden rounded-2xl bg-sky-soft p-4">
      <div
        className="relative w-full overflow-hidden rounded-xl bg-card shadow-[0_12px_30px_-18px_rgb(24_42_58/0.5)] ring-1 ring-navy/10"
        style={{ aspectRatio: `${w} / ${h}` }}
      >
        <img src={`/screens/${name}.png`} alt="" className="absolute max-w-none dark:hidden" style={style} />
        <img src={`/screens/${name}-dark.png`} alt="" className="absolute hidden max-w-none dark:block" style={style} />
      </div>
    </div>
  );
};

const AgentsGrid = () => (
  <div className="grid min-h-40 flex-1 grid-cols-3 gap-2 rounded-2xl bg-cream-soft p-3">
    {agents.map((agent) => (
      <div
        key={agent.name}
        className="flex flex-col items-center justify-center gap-2 rounded-xl bg-card/80 text-sm font-bold text-navy"
      >
        <span
          aria-hidden
          className="size-6 bg-current"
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

const Features = () => (
  <section id="features" className="scroll-mt-8 py-24 md:py-32">
    <div className="container">
      <div className="mx-auto mb-14 max-w-2xl text-center">
        <h2 className="text-4xl font-extrabold tracking-tight text-navy md:text-5xl">
          Every agent, at a glance
        </h2>
        <p className="mt-4 text-lg font-medium text-navy-soft">
          Stop juggling terminal tabs. Loopy keeps every thread, project and
          agent in one quiet window.
        </p>
      </div>
      <BentoGrid>
        <BentoGridItem
          className="md:col-span-2"
          header={<Crop name="app" x={0} y={104} w={760} h={250} />}
          title="Every project, one sidebar"
          description="Threads from all your repos in one list, grouped by project, with the newest work on top."
        />
        <BentoGridItem
          header={<Crop name="approval" x={4} y={238} w={248} h={196} />}
          title="See who needs you"
          description="A dot shows which agents are working, done, or waiting on your answer."
        />
        <BentoGridItem
          header={<Crop name="app" x={1148} y={184} w={280} h={108} />}
          title="Worktrees that keep your work"
          description="Give each thread its own Git worktree. Loopy won't delete one that still has unsaved changes."
        />
        <BentoGridItem
          className="md:col-span-2"
          header={<AgentsGrid />}
          title="Bring your own agents"
          description="Sign in to Claude Code, Codex, Cursor and more with the plans you already have. Loopy never meters or resells anything."
        />
      </BentoGrid>
    </div>
  </section>
);

export { Features };
