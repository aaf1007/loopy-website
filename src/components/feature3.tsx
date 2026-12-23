import { Frame, SectionHead } from "@/components/grid-frame";
import { Reveal } from "@/components/reveal";

const points = [
  {
    title: "No tracking",
    description: "Your threads and settings stay on your computer. Your code goes only to the agents you run and the services you connect.",
  },
  {
    title: "Your own plans",
    description: "Agents run on the subscriptions and API keys you already have. Nothing in between.",
  },
];

const Feature3 = () => (
  <section id="privacy" className="scroll-mt-8">
    <Frame>
      <Reveal>
        <SectionHead
          eyebrow="Privacy"
          title="Your agents. Your computer. Your subscriptions."
          description="Loopy is a window onto the agents you already use, not another service between you and them."
        />
      </Reveal>
      <div className="grid border-t border-line md:grid-cols-2">
        {points.map((point, i) => (
          <Reveal
            key={point.title}
            index={i}
            className="border-b border-line last:border-b-0 md:border-b-0 md:border-r md:last:border-r-0"
          >
            <div className="flex h-full min-h-52 flex-col p-6 md:p-10">
              <span className="font-mono text-xs text-faint">0{i + 1}</span>
              <h3 className="mt-auto text-lg font-semibold tracking-tight text-navy">{point.title}</h3>
              <p className="mt-2 max-w-xs leading-snug text-navy-soft">{point.description}</p>
            </div>
          </Reveal>
        ))}
      </div>
    </Frame>
  </section>
);

export { Feature3 };
