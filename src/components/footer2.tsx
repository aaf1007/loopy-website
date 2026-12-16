import Link from "next/link";

import { Frame } from "@/components/grid-frame";
import { LoopyIcon } from "@/components/loopy-icon";
import { ThemeToggle } from "@/components/theme-toggle";
import { site } from "@/lib/site";

const columns = [
  {
    title: "Product",
    links: [
      { name: "Features", href: "/#features" },
      { name: "Privacy", href: "/#privacy" },
      { name: "FAQ", href: "/#faq" },
      { name: "Download", href: site.downloads },
      { name: "Updates", href: site.updates },
    ],
  },
  {
    title: "Project",
    links: [
      { name: "GitHub", href: site.github },
      { name: "Report a bug", href: site.issues },
      { name: "MIT license", href: site.license },
      { name: "Legal", href: "/legal" },
    ],
  },
];

const linkClass = "text-navy-soft underline decoration-foreground/20 underline-offset-4 transition-colors hover:text-navy hover:decoration-foreground/50";

const Footer2 = () => (
  <footer>
    <Frame>
      <div className="grid md:grid-cols-[1.6fr_1fr_1fr]">
        <div className="flex flex-col justify-between gap-10 border-b border-line p-6 md:border-r md:border-b-0 md:p-10">
          <div>
            <Link href="/" className="inline-flex items-center gap-2.5 text-base font-semibold tracking-tight text-navy">
              <LoopyIcon size={26} className="rounded-[7px]" />
              Loopy
              <span className="rounded-[3px] border border-line px-1.5 py-0.5 font-mono text-[10px] font-medium tracking-[0.12em] text-navy-soft uppercase">Beta</span>
              <span className="sr-only">home</span>
            </Link>
            <p className="mt-4 max-w-56 text-sm leading-snug text-navy-soft">A workspace for coding agents, free and open source.</p>
          </div>
          <div className="flex items-center justify-between gap-4">
            <p className="font-mono text-xs text-navy-soft">© 2026 Loopy · Built on open-source T3 Code</p>
            <ThemeToggle />
          </div>
        </div>
        {columns.map((col) => (
          <div key={col.title} className="border-b border-line p-6 last:border-b-0 md:border-r md:border-b-0 md:p-10 md:last:border-r-0">
            <h3 className="font-mono text-[11px] tracking-[0.14em] text-navy-soft uppercase">{col.title}</h3>
            <ul className="mt-5 space-y-3 text-sm">
              {col.links.map((link) => (
                <li key={link.name}>
                  <a href={link.href} className={linkClass}>
                    {link.name}
                  </a>
                </li>
              ))}
            </ul>
          </div>
        ))}
      </div>

      <div aria-hidden className="relative h-32 overflow-hidden border-t border-line select-none md:h-52">
        <span
          className="absolute inset-x-0 top-0 text-center text-[clamp(8rem,30vw,22rem)] leading-[0.85] font-semibold tracking-tighter text-transparent"
          style={{ WebkitTextStroke: "1px var(--stroke)" }}
        >
          Loopy
        </span>
      </div>
    </Frame>
  </footer>
);

export { Footer2 };
