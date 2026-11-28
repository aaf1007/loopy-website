"use client";

import { AsciiField, hash, type FieldSpec } from "./ascii-field";

type Layer = { base: number; amp: number; f: [number, number]; ph: [number, number]; drift: number; bright: number };

// Far to near. Nearer ranges are taller, brighter, and drift a touch faster.
const layers: Layer[] = [
  { base: 0.42, amp: 0.2, f: [7, 17], ph: [0.4, 2.1], drift: 0.006, bright: 0.45 },
  { base: 0.58, amp: 0.24, f: [5, 13], ph: [1.7, 0.3], drift: 0.012, bright: 0.7 },
  { base: 0.74, amp: 0.27, f: [4, 10], ph: [3.1, 1.2], drift: 0.02, bright: 1 },
];

// Ridged noise: 1 - |sin| gives sharp peaks and rounded valleys.
const line = (l: Layer, nx: number, t: number) => {
  const x = nx + t * l.drift;
  const a = 1 - Math.abs(Math.sin(x * l.f[0] + l.ph[0]));
  const b = 1 - Math.abs(Math.sin(x * l.f[1] + l.ph[1]));
  return l.base - l.amp * (0.7 * a + 0.3 * b * a);
};

// Axis: atmosphere. Three layered mountain ranges in grain; the pointer shifts them in parallax.
const spec: FieldSpec = {
  ramp: " .:-=+*#%@",
  behind: 0.6,
  ink: { low: [64, 64, 66], high: [232, 232, 234] },
  inkLight: { low: [150, 150, 154], high: [18, 18, 20] },
  tone(c) {
    const nx = c.x / c.w;
    const ny = c.y / c.h;
    const shift = (c.px / c.w - 0.5) * 0.03 * c.pa;
    for (let i = layers.length - 1; i >= 0; i--) {
      const l = layers[i];
      const sx = nx + shift * (i + 1);
      const d = ny - line(l, sx, c.t);
      if (d < 0) continue;
      // Facets: slopes that face left catch the light.
      const slope = (line(l, sx + 0.004, c.t) - line(l, sx - 0.004, c.t)) / 0.008;
      const lit = Math.min(1, Math.max(0.3, 0.55 - slope * 0.5));
      const grain = 0.6 + 0.4 * hash(c.col, c.row, Math.floor(c.t * 0.6));
      if (d < 0.02) return Math.min(1, l.bright * 1.4) * grain;
      return l.bright * lit * (0.4 + 0.6 * Math.exp(-d * 5)) * grain;
    }
    return 0;
  },
};

export const Mountains = ({ className }: { className?: string }) => <AsciiField spec={spec} className={className} />;
