import { Frame, SectionHead } from "@/components/grid-frame";
import { Reveal } from "@/components/reveal";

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
    question: "Does my code leave my computer?",
    answer:
      "Loopy runs on your computer and keeps your threads there. Your code goes only to the agents you choose to run and the services you connect. Give a bot a connector, and that service receives what the bot sends it.",
  },
  {
    question: "Which platforms does Loopy run on?",
    answer:
      "macOS (Apple Silicon and Intel), Windows and Linux. An iPhone app is next.",
  },
  {
    question: "Where did Loopy come from?",
    answer: "Loopy is built on T3 Code, an open-source project, and stays open source.",
  },
];

const Faq5 = () => (
  <section id="faq" className="scroll-mt-8">
    <Frame>
      <Reveal>
        <SectionHead eyebrow="FAQ" title="Questions, answered" />
      </Reveal>
      <div className="grid border-t border-line md:grid-cols-2">
        {faqs.map((faq, index) => (
          <Reveal
            key={faq.question}
            index={index % 2}
            className="border-b border-line last:border-b-0 md:odd:border-r md:last:col-span-2 md:last:border-r-0"
          >
            <div className="flex h-full gap-5 p-6 md:p-10">
              <span className="font-mono text-xs leading-7 text-faint">0{index + 1}</span>
              <div>
                <h3 className="text-lg font-semibold tracking-tight text-navy">{faq.question}</h3>
                <p className="mt-2 leading-snug text-navy-soft">{faq.answer}</p>
              </div>
            </div>
          </Reveal>
        ))}
      </div>
    </Frame>
  </section>
);

export { Faq5 };
