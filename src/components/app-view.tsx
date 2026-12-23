"use client";

import { useLayoutEffect, useRef, useState } from "react";

import { cn } from "cn";

// The real Loopy interface, not a redraw: static snapshots of the shipped app's own markup and
// stylesheet (public/mock, made by scripts/capture-native.mjs) shown in an inert iframe. The frame is
// the app window at 1440x900; `x, y, w, h` pick the region to show, scaled to fill the container.
const WINDOW_W = 1440;
const WINDOW_H = 900;

type View = "thread" | "approval" | "worktree" | "profiles" | "bots" | "workflow";

export function AppView({
  view,
  x,
  y,
  w,
  h,
  label,
  className,
}: {
  view: View;
  x: number;
  y: number;
  w: number;
  h: number;
  label: string;
  className?: string;
}) {
  const box = useRef<HTMLDivElement>(null);
  const [scale, setScale] = useState(0);

  useLayoutEffect(() => {
    const el = box.current;
    if (!el) return;
    const update = () => setScale(el.clientWidth / w);
    update();
    const observer = new ResizeObserver(update);
    observer.observe(el);
    return () => observer.disconnect();
  }, [w]);

  const frame = (scheme: "light" | "dark") => (
    <iframe
      key={scheme}
      src={`/mock/${view}-${scheme}.html`}
      title=""
      aria-hidden
      tabIndex={-1}
      loading="lazy"
      className={cn("absolute top-0 left-0 origin-top-left border-0", scheme === "light" ? "dark:hidden" : "hidden dark:block")}
      style={{ width: WINDOW_W, height: WINDOW_H, transform: `translate(${-x * scale}px, ${-y * scale}px) scale(${scale})` }}
    />
  );

  return (
    <div
      ref={box}
      role="img"
      aria-label={label}
      className={cn("pointer-events-none relative w-full overflow-hidden rounded-[3px] ring-1 ring-line", className)}
      style={{ aspectRatio: `${w} / ${h}`, opacity: scale ? 1 : 0 }}
    >
      {frame("light")}
      {frame("dark")}
    </div>
  );
}
