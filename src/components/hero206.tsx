"use client";

import { IconBrandApple, IconBrandGithub } from "@tabler/icons-react";
import { cn } from "cn";

import {
  Marquee,
  MarqueeContent,
  MarqueeFade,
  MarqueeItem,
} from "@/components/kibo-ui/marquee";
import { Button } from "@/components/ui/button";
import { BlurredText } from "@/components/ui/streaming-text";
import { agents, site } from "@/lib/site";

const AgentLogo = ({ name, logo }: { name: string; logo: string }) => (
  <span className="flex items-center gap-2 text-[15px] font-bold whitespace-nowrap text-navy/70">
    <span
      aria-hidden
      className="size-5 bg-current"
      style={{
        maskImage: `url(${logo})`,
        maskSize: "contain",
        maskRepeat: "no-repeat",
        maskPosition: "center",
      }}
    />
    {name}
  </span>
);

const Hero206 = ({ className }: { className?: string }) => {
  return (
    <section className={cn("relative overflow-hidden", className)}>
      <div className="relative z-10 container pt-16 pb-0 md:pt-24">
        <header className="relative mx-auto max-w-4xl text-center">
          <p className="mx-auto mb-6 w-fit rounded-full bg-card/70 px-4 py-1.5 text-sm font-bold text-navy-soft ring-1 ring-navy/5">
            Free and open source · for macOS
          </p>
          <BlurredText
            as="h1"
            text="The calm control room for your coding agents."
            className="justify-center text-[2.6rem] leading-[1.05] font-extrabold tracking-tight text-navy md:text-6xl lg:text-7xl"
          />
          <p className="mx-auto mt-6 max-w-2xl text-lg font-medium text-balance text-navy-soft lg:text-xl">
            Run Claude Code, Codex and more side by side, across every project.
            Loopy shows which agents are working, which are done, and which need
            you.
          </p>
          <div className="mt-9 flex flex-col items-center justify-center gap-3 sm:flex-row">
            <Button asChild size="lg" className="h-12 rounded-full px-7 text-base font-bold shadow-[0_8px_24px_-8px_rgb(24_42_58/0.5)]">
              <a href={site.download}>
                <IconBrandApple className="size-5" />
                Download for macOS
              </a>
            </Button>
            <Button asChild size="lg" variant="ghost" className="h-12 rounded-full px-6 text-base font-bold hover:bg-card/60">
              <a href={site.github}>
                <IconBrandGithub className="size-5" />
                View on GitHub
              </a>
            </Button>
          </div>
          <p className="mt-4 text-sm font-semibold text-navy-soft/80">
            For Apple Silicon Macs ·{" "}
            <a href={site.downloadIntel} className="underline underline-offset-2 hover:text-navy">
              Intel version
            </a>
          </p>
        </header>

        <div className="mt-14 text-center">
          <p className="text-xs font-extrabold tracking-[0.14em] text-navy-soft/70 uppercase">
            Works with the agents you already pay for
          </p>
          <div className="relative mt-5 w-full md:hidden">
            <Marquee>
              <MarqueeContent>
                {agents.map((agent) => (
                  <MarqueeItem key={agent.name} className="mx-5">
                    <AgentLogo {...agent} />
                  </MarqueeItem>
                ))}
              </MarqueeContent>
              <MarqueeFade side="left" className="w-12 from-sky-soft" />
              <MarqueeFade side="right" className="w-12 from-sky-soft" />
            </Marquee>
          </div>
          <div className="mx-auto mt-5 hidden flex-wrap items-center justify-center gap-x-10 gap-y-4 md:flex">
            {agents.map((agent) => (
              <AgentLogo key={agent.name} {...agent} />
            ))}
          </div>
        </div>

        <div className="relative mx-auto mt-16 max-w-6xl md:mt-20">
          <MacWindow name="app" alt="Loopy running several coding agents across projects" />
          <div className="pointer-events-none absolute inset-x-0 bottom-0 h-1/4 bg-linear-to-t from-background to-transparent" />
        </div>
      </div>
    </section>
  );
};

export { Hero206 };

const MacWindow = ({ name, alt }: { name: string; alt: string }) => (
  <div className="relative w-full overflow-hidden rounded-xl bg-card shadow-[0_30px_80px_-20px_rgb(24_42_58/0.35)] ring-1 ring-navy/10 md:rounded-2xl">
    <div className="flex h-9 items-center border-b border-navy/5 bg-muted px-4 md:h-11">
      <div className="flex gap-2">
        <span className="size-3 rounded-full bg-[#ff5f57]" />
        <span className="size-3 rounded-full bg-[#febc2e]" />
        <span className="size-3 rounded-full bg-[#28c840]" />
      </div>
      <span className="flex-1 pr-14 text-center text-xs font-bold text-navy-soft">Loopy</span>
    </div>
    <img src={`/screens/${name}.png`} alt={alt} className="block w-full dark:hidden" />
    <img src={`/screens/${name}-dark.png`} alt={alt} className="hidden w-full dark:block" />
  </div>
);
