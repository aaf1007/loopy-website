import { IconBrandApple, IconBrandGithub } from "@tabler/icons-react";
import { cn } from "cn";

import { Button } from "@/components/ui/button";
import { DitherGradient } from "@/components/ui/dither-gradient";
import { site } from "@/lib/site";

const Cta10 = ({ className }: { className?: string }) => {
  return (
    <section className={cn("pb-12 md:pb-16", className)}>
      <div className="container">
        <div className="relative mx-auto flex w-full flex-col gap-10 overflow-hidden rounded-[2rem] bg-sky p-8 md:p-14 lg:flex-row lg:items-center">
          <DitherGradient angle={20} colorFrom="#9fd8fb" colorMid="#c9eafe" colorTo="#fff4dc" intensity={0.3} className="dark:hidden" />
          <DitherGradient angle={20} colorFrom="#262626" colorMid="#1a1a1a" colorTo="#241f16" intensity={0.3} className="hidden dark:block" />
          <div className="relative z-10 flex flex-1 flex-col gap-4">
            <h2 className="text-3xl font-extrabold tracking-tight text-navy md:text-5xl">
              Give your agents a calmer home.
            </h2>
            <p className="max-w-md text-lg font-medium text-navy-soft">
              Free for macOS, on Apple Silicon and{" "}
              <a href={site.downloadIntel} className="underline underline-offset-2 hover:text-navy">
                Intel
              </a>
              .
            </p>
            <div className="mt-4 flex flex-col gap-3 sm:flex-row">
              <Button asChild size="lg" className="h-12 rounded-full px-7 text-base font-bold">
                <a href={site.download}>
                  <IconBrandApple className="size-5" />
                  Download for macOS
                </a>
              </Button>
              <Button asChild size="lg" variant="ghost" className="h-12 rounded-full px-6 text-base font-bold hover:bg-card/60">
                <a href={site.github}>
                  <IconBrandGithub className="size-5" />
                  Star on GitHub
                </a>
              </Button>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};

export { Cta10 };
