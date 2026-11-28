import { IconBrandGithub } from "@tabler/icons-react";

import { DownloadLink } from "@/components/download-link";
import { Frame, btnGhost, btnSolid } from "@/components/grid-frame";
import { Reveal } from "@/components/reveal";
import { Button } from "@/components/ui/button";
import { site } from "@/lib/site";

const Cta10 = () => (
  <section>
    <Frame>
      <Reveal className="flex flex-col items-center px-6 py-24 text-center md:py-32">
        <h2 className="text-3xl font-semibold tracking-tight text-navy md:text-4xl">Give your agents a calmer home.</h2>
        <p className="mt-4 text-lg text-navy-soft">
          Free for macOS, Windows and Linux.{" "}
          <a href={site.downloads} className="underline underline-offset-2 hover:text-navy">
            All downloads
          </a>
          .
        </p>
        <div className="mt-10 flex flex-col gap-3 sm:flex-row">
          <Button asChild size="lg" className={btnSolid}>
            <DownloadLink icon />
          </Button>
          <Button asChild size="lg" variant="ghost" className={btnGhost}>
            <a href={site.github}>
              <IconBrandGithub className="size-4" />
              Star on GitHub
            </a>
          </Button>
        </div>
      </Reveal>
    </Frame>
  </section>
);

export { Cta10 };
