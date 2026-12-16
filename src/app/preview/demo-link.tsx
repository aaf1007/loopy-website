"use client";

import { motion, useReducedMotion } from "motion/react";
import Link from "next/link";
import { useSelectedLayoutSegment } from "next/navigation";

import { site } from "@/lib/site";

export function DemoLink({ id, defaultId, children }: { id: string; defaultId: string; children: React.ReactNode }) {
  const reducedMotion = useReducedMotion();
  const active = useSelectedLayoutSegment() || defaultId;
  return (
    <Link
      href={`${site.preview}/${id}`}
      scroll={false}
      aria-current={active === id ? "page" : undefined}
      className="group relative isolate flex items-center justify-center gap-3 border-line px-2 py-4 odd:border-r hover:bg-foreground/5 max-sm:nth-[-n+2]:border-b sm:border-r sm:last:border-0"
    >
      {active === id && (
        <motion.span
          aria-hidden
          layoutId={reducedMotion ? undefined : "preview-selection"}
          transition={{ duration: 0.25, ease: [0.23, 1, 0.32, 1] }}
          className="absolute inset-0 -z-10 border-b-2 border-[#d97726] bg-orange-500/8"
        />
      )}
      {children}
    </Link>
  );
}
