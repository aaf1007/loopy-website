import Link from "next/link";

import { Frame } from "@/components/grid-frame";
import { LoopyIcon } from "@/components/loopy-icon";
import { ThemeToggle } from "@/components/theme-toggle";
import { site } from "@/lib/site";

// Top bar for inner pages (the home page has its own inside the hero).
export const SiteNav = () => (
  <header className="border-b border-line">
    <Frame className="flex h-16 items-center justify-between px-6">
      <Link href="/" className="inline-flex items-center gap-2.5 text-base font-semibold tracking-tight text-navy">
        <LoopyIcon size={26} className="rounded-[7px]" />
        Loopy
        <span className="rounded-[3px] border border-line px-1.5 py-0.5 font-mono text-[10px] font-medium tracking-[0.12em] text-navy-soft uppercase">Beta</span>
        <span className="sr-only">home</span>
      </Link>
      <nav className="flex items-center gap-6 text-sm text-navy-soft">
        <Link href="/#features" className="hidden transition-colors hover:text-navy sm:inline">Features</Link>
        <Link href="/#faq" className="hidden transition-colors hover:text-navy sm:inline">FAQ</Link>
        <Link href={site.updates} className="transition-colors hover:text-navy">Updates</Link>
        <a href={site.github} className="hidden transition-colors hover:text-navy sm:inline">GitHub</a>
        <ThemeToggle />
      </nav>
    </Frame>
  </header>
);
