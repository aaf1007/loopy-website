import { cn } from "cn";

import { Card, CardContent } from "@/components/ui/card";

const points = [
  {
    title: "No account",
    description: "Download it and start. Loopy never asks you to sign up.",
  },
  {
    title: "No tracking",
    description:
      "Your threads and settings stay on your Mac. Your code goes only to the agents you run.",
  },
  {
    title: "Your own plans",
    description:
      "Agents run on the subscriptions and API keys you already have. Nothing in between.",
  },
];

const Feature3 = ({ className }: { className?: string }) => {
  return (
    <section
      id="privacy"
      className={cn("scroll-mt-8 bg-ink py-24 text-[#fffdf8] md:py-32", className)}
    >
      <div className="container">
        <div className="mx-auto flex max-w-5xl flex-col items-center text-center">
          <h2 className="text-4xl font-extrabold tracking-tight text-balance md:text-5xl">
            Your agents. Your Mac. Your subscriptions.
          </h2>
          <p className="mt-4 max-w-xl text-lg font-medium text-ink-muted">
            Loopy is a window onto the agents you already use, not another
            service between you and them.
          </p>

          <div className="mt-14 grid w-full grid-cols-1 gap-5 md:grid-cols-3">
            {points.map((point) => (
              <Card
                key={point.title}
                className="rounded-3xl border-0 bg-white/[0.06] py-7 text-left text-[#fffdf8] ring-1 ring-white/10"
              >
                <CardContent className="px-7">
                  <span className="mb-5 block size-2.5 rounded-full bg-cream" />
                  <h3 className="mb-2 text-xl font-extrabold">{point.title}</h3>
                  <p className="leading-snug font-medium text-ink-muted/90">
                    {point.description}
                  </p>
                </CardContent>
              </Card>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
};

export { Feature3 };
