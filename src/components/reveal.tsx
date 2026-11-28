"use client";

import { useEffect, useRef, useState } from "react";
import { cn } from "cn";

// Rises in once as it enters the viewport. Content already on screen, or any
// visitor who prefers reduced motion, just sees it.
export function Reveal({ index = 0, className, children }: { index?: number; className?: string; children: React.ReactNode }) {
  const ref = useRef<HTMLDivElement>(null);
  const [state, setState] = useState<"idle" | "armed" | "in">("idle");

  useEffect(() => {
    const el = ref.current;
    if (!el || matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    if (el.getBoundingClientRect().top < innerHeight * 0.9) return;
    setState("armed");
    const io = new IntersectionObserver(
      ([e]) => {
        if (e.isIntersecting) {
          setState("in");
          io.disconnect();
        }
      },
      { rootMargin: "0px 0px -10% 0px", threshold: 0.08 },
    );
    io.observe(el);
    return () => io.disconnect();
  }, []);

  return (
    <div ref={ref} className={cn("reveal", className)} data-reveal={state} style={{ "--i": index } as React.CSSProperties}>
      {children}
    </div>
  );
}
