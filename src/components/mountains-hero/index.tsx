import Link from "next/link";

import { LoopyIcon } from "@/components/loopy-icon";
import { ThemeToggle } from "@/components/theme-toggle";
import { DownloadLink, DownloadNote } from "@/components/download-link";
import { site } from "@/lib/site";

import { Mountains } from "./mountains";
import "./mountains-hero.css";

const menu = [
  { title: "Features", url: "#features" },
  { title: "Privacy", url: "#privacy" },
  { title: "FAQ", url: "#faq" },
  { title: "Updates", url: site.updates },
];

// Self-contained hero, light and dark: neutral palette, ASCII mountain field, real app screenshot.
// Entrance: 12px rise, 900ms, expo-out, 90ms steps from 240ms.
export function MountainsHero() {
  const i = (n: number) => ({ "--i": n }) as React.CSSProperties;
  return (
    <section className="ph">
      <Mountains />
      <nav className="ph-nav">
        <Link href="/" className="ph-logo">
          <LoopyIcon size={26} />
          Loopy
          <span className="ph-beta">Beta</span>
        </Link>
        <div className="ph-links">
          {menu.map((m) => (
            <a key={m.title} href={m.url}>{m.title}</a>
          ))}
        </div>
        <div className="ph-actions">
          <ThemeToggle />
          <a className="ph-btn ph-btn-solid ph-btn-sm" href={site.downloads}>Download</a>
        </div>
      </nav>

      <div className="ph-copy" data-clear>
        <h1 className="ph-rise" style={i(0)}>The calm control room for your coding agents.</h1>
        <p className="ph-rise" style={i(1)}>
          Run Claude Code, Codex and more side by side, across every project. Loopy shows which agents are working, which are done, and which need you.
        </p>
        <div className="ph-cta ph-rise" style={i(2)}>
          <DownloadLink icon className="ph-btn ph-btn-solid gap-2">Download Stable</DownloadLink>
          <Link className="ph-btn ph-btn-ghost" href={site.preview}>Explore Preview</Link>
        </div>
        <p className="ph-note ph-rise" style={i(3)}>
          <DownloadNote /> · <a href={site.github}>GitHub</a>
        </p>
      </div>

      <div className="ph-win ph-rise" style={i(4)}>
        <img className="shot-light" src="/screens/app.png" alt="Loopy running several coding agents across projects" />
        <img className="shot-dark" src="/screens/app-dark.png" alt="Loopy running several coding agents across projects" />
      </div>
    </section>
  );
}
