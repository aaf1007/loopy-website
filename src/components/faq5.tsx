import { cn } from "cn";

import { Badge } from "@/components/ui/badge";

const faqs = [
  {
    question: "Is Loopy free?",
    answer:
      "Yes. Loopy is free and open source under the MIT license. You only pay for the agent plans you already use.",
  },
  {
    question: "Which agents does it work with?",
    answer:
      "Claude Code, Codex, Cursor, OpenCode, Grok, Antigravity, Kiro and more. Each one signs in with your own account.",
  },
  {
    question: "Does my code leave my Mac?",
    answer:
      "Loopy runs on your Mac and keeps your threads there. Your code goes only to the agents you choose to run.",
  },
  {
    question: "Do I need an account?",
    answer: "No. There is no Loopy account to make.",
  },
  {
    question: "What about Windows, Linux or iPhone?",
    answer:
      "Loopy is for macOS today, on Apple Silicon and Intel. An iPhone app is next.",
  },
  {
    question: "Where did Loopy come from?",
    answer: "Loopy is built on T3 Code, an open-source project, and stays open source.",
  },
];

const Faq5 = ({ className }: { className?: string }) => {
  return (
    <section id="faq" className={cn("scroll-mt-8 py-24 md:py-32", className)}>
      <div className="container">
        <div className="text-center">
          <Badge className="rounded-full bg-sky-soft px-3 text-xs font-bold text-navy">
            FAQ
          </Badge>
          <h2 className="mt-4 text-4xl font-extrabold tracking-tight text-navy md:text-5xl">
            Questions, answered
          </h2>
        </div>
        <div className="mx-auto mt-14 grid max-w-4xl gap-x-12 gap-y-10 md:grid-cols-2">
          {faqs.map((faq, index) => (
            <div key={faq.question} className="flex gap-4">
              <span className="flex size-7 shrink-0 items-center justify-center rounded-full bg-cream-soft font-mono text-xs font-bold text-otter">
                {index + 1}
              </span>
              <div>
                <h3 className="mb-1.5 text-lg font-extrabold text-navy">
                  {faq.question}
                </h3>
                <p className="leading-snug font-medium text-navy-soft">
                  {faq.answer}
                </p>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
};

export { Faq5 };
