import { Frame } from "@/components/grid-frame";
import { SiteNav } from "@/components/site-nav";

export default function LegalLayout({ children }: { children: React.ReactNode }) {
  return (
    <>
      <SiteNav />
      <main className="flex flex-1">
        <Frame className="px-6 py-14 md:px-10 md:py-16">
          <div className="max-w-2xl leading-relaxed text-navy-soft [&_a]:font-medium [&_a]:text-navy [&_a]:underline-offset-4 [&_article_a]:underline [&_h1]:text-4xl [&_h1]:font-semibold [&_h1]:tracking-tight [&_h1]:text-navy [&_h2]:text-xl [&_h2]:font-semibold [&_h2]:tracking-tight [&_h2]:text-navy [&_section]:space-y-3">
            {children}
          </div>
        </Frame>
      </main>
    </>
  );
}
