"use client";

import { useEffect, useRef, useSyncExternalStore } from "react";

type RGB = [number, number, number];

/** One grid cell, handed to a variant's tone function. Mutated in place: never keep a reference. */
export type Cell = {
  col: number;
  row: number;
  cols: number;
  rows: number;
  /** Cell centre and canvas size, in CSS px. */
  x: number;
  y: number;
  w: number;
  h: number;
  /** Seconds since mount. */
  t: number;
  /** Smoothed pointer position in canvas px, and how active it is (0 to 1). */
  px: number;
  py: number;
  pa: number;
};

export type FieldSpec = {
  /** Glyph cell in CSS px. */
  cell?: [number, number];
  ramp?: string;
  /** Minimum density kept behind the copy (0 clears it fully). */
  behind?: number;
  ink: { low: RGB; high: RGB };
  /** Ink used when the page is in light mode (dark glyphs on a light page). */
  inkLight?: { low: RGB; high: RGB };
  /** Called whenever the grid is (re)built. Call redraw() after async work. */
  setup?: (grid: { cols: number; rows: number; redraw: () => void }) => void;
  tone: (c: Cell) => number;
  glyph?: (tone: number, c: Cell) => string;
};

export const hash = (a: number, b = 0, c = 0) => {
  let h = Math.imul(a | 0, 374761393) + Math.imul(b | 0, 668265263) + Math.imul(c | 0, 1274126177);
  h = Math.imul(h ^ (h >>> 13), 1274126177);
  return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
};

const clamp = (x: number, a = 0, b = 1) => Math.min(b, Math.max(a, x));
const smooth = (a: number, b: number, x: number) => {
  const t = clamp((x - a) / (b - a));
  return t * t * (3 - 2 * t);
};

const DEVELOP_DELAY = 250;
const DEVELOP_MS = 2600;
const BAND = 0.4;
const TRAIL_DECAY = 0.992;
const BRUSH = 84;

/**
 * Canvas ASCII field. Same motion grammar as the reference: it develops once,
 * bottom-up, as scattered cells; thins out around the copy marked [data-clear];
 * and a mouse leaves a fading trail. Nothing moves under prefers-reduced-motion.
 */
const REDUCE_QUERY = "(prefers-reduced-motion: reduce)";
const subscribeReduce = (onChange: () => void) => {
  const query = matchMedia(REDUCE_QUERY);
  query.addEventListener("change", onChange);
  return () => query.removeEventListener("change", onChange);
};

export function AsciiField({ spec, clear = "[data-clear]", className = "ph-field" }: { spec: FieldSpec; clear?: string; className?: string }) {
  const ref = useRef<HTMLCanvasElement>(null);
  // Live preference: toggling reduced motion restarts the effect, which stops the loop and pointer trail.
  const reduce = useSyncExternalStore(subscribeReduce, () => matchMedia(REDUCE_QUERY).matches, () => false);

  useEffect(() => {
    const canvas = ref.current!;
    const g = canvas.getContext("2d")!;
    const host = canvas.parentElement!;
    const mouse = matchMedia("(hover: hover) and (pointer: fine)").matches && !reduce;
    const [cw, ch] = spec.cell ?? [9, 15];
    const ramp = spec.ramp ?? " .:-=+*#%@";
    const buildStyles = () => {
      const light = !document.documentElement.classList.contains("dark");
      const ink = light && spec.inkLight ? spec.inkLight : spec.ink;
      return Array.from({ length: 17 }, (_, i) => {
        const q = i / 16;
        const c = ink.low.map((l, k) => Math.round(l + (ink.high[k] - l) * q));
        return `rgba(${c[0]},${c[1]},${c[2]},${(0.22 + 0.78 * q).toFixed(3)})`;
      });
    };
    let styles = buildStyles();

    let w = 0, h = 0, cols = 0, rows = 0;
    let weights = new Float32Array(0);
    let trail = new Float32Array(0);
    let px = 0, py = 0, tx = 0, ty = 0, pa = 0, lastMove = -1e9;
    let last: [number, number] | null = null;
    let visible = true;
    let raf = 0;
    const t0 = performance.now();
    const cell: Cell = { col: 0, row: 0, cols: 0, rows: 0, x: 0, y: 0, w: 0, h: 0, t: 0, px: 0, py: 0, pa: 0 };

    const computeWeights = () => {
      const b = canvas.getBoundingClientRect();
      let l = Infinity, t = Infinity, r = -Infinity, bt = -Infinity;
      host.querySelectorAll(clear).forEach((el) => {
        const q = el.getBoundingClientRect();
        if (!q.width) return;
        l = Math.min(l, q.left); t = Math.min(t, q.top); r = Math.max(r, q.right); bt = Math.max(bt, q.bottom);
      });
      const has = l !== Infinity;
      const cx = has ? (l + r) / 2 - b.left : 0;
      const cy = has ? (t + bt) / 2 - b.top : 0;
      const rx = has ? (r - l) / 2 + 12 : 1;
      const ry = has ? (bt - t) / 2 + 24 : 1;
      for (let row = 0; row < rows; row++) {
        const y = row * ch + ch / 2;
        const edge = smooth(56, 150, y) * (1 - smooth(h - 140, h - 10, y));
        for (let col = 0; col < cols; col++) {
          const x = col * cw + cw / 2;
          const e = has ? Math.hypot((x - cx) / rx, (y - cy) / ry) : 2;
          const keep = spec.behind ?? 0;
          weights[row * cols + col] = (keep + (1 - keep) * smooth(0.75, 1.2, e)) * edge;
        }
      }
    };

    const draw = (now: number) => {
      const t = reduce ? 4 : (now - t0) / 1000;
      const p = reduce ? 1 : clamp((now - t0 - DEVELOP_DELAY) / DEVELOP_MS);
      const dev = 1 - (1 - p) ** 3;
      px += (tx - px) * 0.12;
      py += (ty - py) * 0.12;
      pa += ((mouse && now - lastMove < 1600 ? 1 : 0) - pa) * 0.06;
      g.clearRect(0, 0, w, h);
      g.font = `${ch - 3}px "Geist Mono", ui-monospace, Menlo, monospace`;
      g.textAlign = "center";
      g.textBaseline = "middle";
      cell.cols = cols; cell.rows = rows; cell.w = w; cell.h = h; cell.t = t; cell.px = px; cell.py = py; cell.pa = pa;
      for (let row = 0; row < rows; row++) {
        const y = row * ch + ch / 2;
        const reveal = clamp((dev * (1 + BAND) - (1 - y / h)) / BAND);
        for (let col = 0; col < cols; col++) {
          const i = row * cols + col;
          if (trail[i] > 0) trail[i] = trail[i] < 0.01 ? 0 : trail[i] * TRAIL_DECAY;
          const wt = weights[i];
          if (wt < 0.02 || reveal <= 0) continue;
          const x = col * cw + cw / 2;
          cell.col = col; cell.row = row; cell.x = x; cell.y = y;
          let tone = spec.tone(cell) * wt;
          if (tone < 0.02) continue;
          tone *= clamp((reveal - 0.7 * hash(col, row, 7)) / 0.3);
          tone = Math.min(1, tone * (1 + 1.4 * trail[i]) + trail[i] * 0.25);
          const q = Math.round(tone * 16);
          if (q < 1) continue;
          const ch2 = spec.glyph ? spec.glyph(tone, cell) : ramp[Math.min(ramp.length - 1, Math.floor(tone * ramp.length))];
          if (ch2 === " ") continue;
          g.fillStyle = styles[q];
          g.fillText(ch2, x, y);
        }
      }
    };

    const redraw = () => reduce && draw(performance.now());

    const layout = () => {
      const r = canvas.getBoundingClientRect();
      w = r.width; h = r.height;
      cols = Math.ceil(w / cw); rows = Math.ceil(h / ch);
      const dpr = Math.min(devicePixelRatio || 1, 2);
      canvas.width = Math.round(w * dpr);
      canvas.height = Math.round(h * dpr);
      g.setTransform(dpr, 0, 0, dpr, 0, 0);
      weights = new Float32Array(cols * rows);
      trail = new Float32Array(cols * rows);
      computeWeights();
      spec.setup?.({ cols, rows, redraw });
      redraw();
    };

    const stamp = (x: number, y: number) => {
      const c0 = Math.floor((x - BRUSH) / cw), c1 = Math.ceil((x + BRUSH) / cw);
      const r0 = Math.floor((y - BRUSH) / ch), r1 = Math.ceil((y + BRUSH) / ch);
      for (let row = Math.max(0, r0); row < Math.min(rows, r1); row++) {
        for (let col = Math.max(0, c0); col < Math.min(cols, c1); col++) {
          const d = Math.hypot(col * cw + cw / 2 - x, row * ch + ch / 2 - y) / BRUSH;
          if (d < 1) trail[row * cols + col] = Math.max(trail[row * cols + col], 1 - d * d);
        }
      }
    };

    const onMove = (e: PointerEvent) => {
      const b = canvas.getBoundingClientRect();
      const x = e.clientX - b.left, y = e.clientY - b.top;
      if (x < 0 || y < 0 || x > b.width || y > b.height) { last = null; return; }
      if (last === null) { px = tx = x; py = ty = y; }
      tx = x; ty = y; lastMove = performance.now();
      const [lx, ly] = last ?? [x, y];
      const steps = Math.max(1, Math.ceil(Math.hypot(x - lx, y - ly) / 14));
      for (let s = 1; s <= steps; s++) stamp(lx + ((x - lx) * s) / steps, ly + ((y - ly) * s) / steps);
      last = [x, y];
    };

    const loop = (now: number) => {
      raf = requestAnimationFrame(loop);
      if (visible && !document.hidden) draw(now);
    };

    layout();
    // Re-ink when the theme class on <html> flips.
    const themeObserver = new MutationObserver(() => { styles = buildStyles(); redraw(); });
    themeObserver.observe(document.documentElement, { attributes: true, attributeFilter: ["class"] });
    const ro = new ResizeObserver(layout);
    ro.observe(canvas);
    // Copy positions settle after its entrance; re-measure the clearing once.
    const settle = setTimeout(() => { computeWeights(); redraw(); }, 1400);
    let io: IntersectionObserver | undefined;
    if (!reduce) {
      io = new IntersectionObserver(([en]) => { visible = en.isIntersecting; });
      io.observe(canvas);
      raf = requestAnimationFrame(loop);
    }
    if (mouse) window.addEventListener("pointermove", onMove, { passive: true });
    return () => {
      cancelAnimationFrame(raf);
      clearTimeout(settle);
      ro.disconnect();
      themeObserver.disconnect();
      io?.disconnect();
      window.removeEventListener("pointermove", onMove);
    };
  }, [spec, clear, reduce]);

  return <canvas ref={ref} aria-hidden className={className} />;
}
