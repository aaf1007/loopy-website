"use client";

import Link from "next/link";
import { useState } from "react";
import { ChevronDown } from "lucide-react";

export type LegalItem = { id: string; title: string; meta?: string; href: string; body: React.ReactNode };

export function LegalAccordion({ items }: { items: LegalItem[] }) {
  const [open, setOpen] = useState<string | null>(null);
  return (
    <ul className="divide-y divide-line rounded-[3px] border border-line">
      {items.map((item, i) => {
        const isOpen = open === item.id;
        return (
          <li key={item.id} className="legal-item" style={{ "--i": i + 1 } as React.CSSProperties}>
            <h2 className="!text-base !font-medium">
              <button
                type="button"
                id={`${item.id}-trigger`}
                aria-expanded={isOpen}
                aria-controls={`${item.id}-panel`}
                onClick={() => setOpen(isOpen ? null : item.id)}
                className="press-feedback flex w-full items-center justify-between gap-4 px-5 py-4 text-start [--press-scale:0.99] hover:bg-foreground/5 active:bg-foreground/10"
              >
                <span>
                  {item.title}
                  {item.meta ? <span className="ms-3 font-mono text-xs font-normal text-navy-soft">{item.meta}</span> : null}
                </span>
                <ChevronDown aria-hidden="true" className="legal-chevron size-4 shrink-0" />
              </button>
            </h2>
            <div id={`${item.id}-panel`} role="region" aria-labelledby={`${item.id}-trigger`} data-open={isOpen} inert={!isOpen} className="legal-panel">
              <div className="legal-panel-inner">
                <div className="legal-body space-y-6 border-t border-line px-5 py-6 text-[15px] [&_h2]:mb-2 [&_h2]:text-base">
                  {item.body}
                  <p>
                    <Link href={item.href}>Open as its own page</Link>
                  </p>
                </div>
              </div>
            </div>
          </li>
        );
      })}
    </ul>
  );
}
