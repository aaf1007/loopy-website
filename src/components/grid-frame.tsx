import { cn } from "cn";

import { LoopyIcon } from "@/components/loopy-icon";

// Geometry shared by every section below the hero: one centered column with
// hairline sides, full-bleed hairline rules between sections, and "+" marks
// where the two meet.

const LINE = "border-line";

export const Frame = ({ className, children }: { className?: string; children: React.ReactNode }) => (
  <div className={cn("mx-auto w-full max-w-[70rem] border-x", LINE, className)}>{children}</div>
);

const Plus = ({ className }: { className?: string }) => (
  <span
    aria-hidden
    className={cn(
      "absolute z-10 size-2.5 -translate-x-1/2 -translate-y-1/2",
      "before:absolute before:inset-x-0 before:top-1/2 before:h-px before:bg-foreground/35",
      "after:absolute after:inset-y-0 after:left-1/2 after:w-px after:bg-foreground/35",
      className,
    )}
  />
);

// Thin hatched band between sections. The column's side lines run through it.
export const Rule = () => (
  <div
    aria-hidden
    className={cn(
      "relative h-3.5 w-full overflow-x-clip border-y bg-[repeating-linear-gradient(135deg,var(--hatch)_0_1px,transparent_1px_6px)]",
      LINE,
    )}
  >
    <div className={cn("relative mx-auto h-full max-w-[70rem] border-x bg-background", LINE)}>
      <Plus className="top-0 left-0" />
      <Plus className="top-full left-0" />
      <Plus className="top-0 left-full" />
      <Plus className="top-full left-full" />
    </div>
  </div>
);

export const Eyebrow = ({ children }: { children: React.ReactNode }) => (
  <p className="flex items-center gap-2 font-mono text-[11px] tracking-[0.14em] text-navy-soft uppercase">
    <LoopyIcon size={14} className="rounded-[3px] opacity-80" />
    {children}
  </p>
);

// Eyebrow, title and copy on the left; actions on the right.
export const SectionHead = ({
  heading: Heading = "h2",
  eyebrow,
  title,
  description,
  actions,
}: {
  heading?: "h1" | "h2";
  eyebrow: string;
  title: string;
  description?: string;
  actions?: React.ReactNode;
}) => (
  <div className="flex flex-col gap-8 px-6 py-14 md:flex-row md:items-end md:justify-between md:px-10 md:py-16">
    <div className="max-w-xl">
      <Eyebrow>{eyebrow}</Eyebrow>
      <Heading className="mt-5 text-3xl font-semibold tracking-tight text-balance text-navy md:text-4xl">{title}</Heading>
      {description && <p className="mt-4 text-lg leading-snug text-navy-soft">{description}</p>}
    </div>
    {actions && <div className="flex shrink-0 flex-wrap gap-3">{actions}</div>}
  </div>
);

// Boxy buttons shared by section heads and the closing call to action.
export const btnSolid =
  "h-10 rounded-[3px] border-white/20 bg-black px-4 text-sm font-medium text-white hover:bg-[#262626]";
export const btnGhost = "h-10 rounded-[3px] border-line bg-foreground/5 px-4 text-sm font-medium text-navy hover:bg-foreground/10";
