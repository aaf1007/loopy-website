import Link from "next/link";
import { cn } from "cn";

import { site } from "@/lib/site";

const sections = [
  {
    title: "Product",
    links: [
      { name: "Features", href: "#features" },
      { name: "Download", href: site.download },
      { name: "Releases", href: site.releases },
    ],
  },
  {
    title: "Project",
    links: [
      { name: "GitHub", href: site.github },
      { name: "Report a bug", href: site.issues },
      { name: "MIT license", href: site.license },
    ],
  },
];

const Footer2 = ({ className }: { className?: string }) => {
  return (
    <section className={cn("py-16", className)}>
      <div className="container">
        <footer>
          <div className="grid grid-cols-2 gap-8 lg:grid-cols-6">
            <div className="col-span-2 mb-4 lg:col-span-4 lg:mb-0">
              <Link href="/" aria-label="Loopy home">
                <img src="/brand/wordmark.svg" alt="" className="h-7 dark:hidden" />
                <img src="/brand/wordmark-light.svg" alt="" className="hidden h-7 dark:block" />
              </Link>
              <p className="mt-4 text-sm font-semibold text-navy-soft">
                A workspace for coding agents.
              </p>
            </div>
            {sections.map((section) => (
              <div key={section.title}>
                <h3 className="mb-4 text-sm font-extrabold text-navy">
                  {section.title}
                </h3>
                <ul className="space-y-3 text-sm font-semibold text-navy-soft">
                  {section.links.map((link) => (
                    <li key={link.name} className="hover:text-navy">
                      <a href={link.href}>{link.name}</a>
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </div>
          <div className="mt-12 flex flex-col justify-between gap-4 border-t border-border pt-8 text-xs font-semibold text-navy-soft md:flex-row md:items-center">
            <p>© 2026 Loopy. Built on open-source T3 Code.</p>
            <ul className="flex gap-5">
              <li className="hover:text-navy">
                <a href="/privacy">Privacy</a>
              </li>
              <li className="hover:text-navy">
                <a href="/terms">Terms</a>
              </li>
            </ul>
          </div>
        </footer>
      </div>
    </section>
  );
};

export { Footer2 };
