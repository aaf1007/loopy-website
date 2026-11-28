"use client";

import { IconBrandApple, IconBrandWindows } from "@tabler/icons-react";
import { Terminal } from "lucide-react";
import { useEffect, useState, useSyncExternalStore } from "react";

import { site } from "@/lib/site";

type Os = "mac" | "windows" | "linux";
type Detected = { os: Os; intel: boolean };

const detectOs = (): Os => {
  const ua = navigator.userAgent;
  if (/Windows/i.test(ua)) return "windows";
  if (/iPhone|iPad|Android/i.test(ua)) return "mac";
  if (/Mac/i.test(ua)) return "mac";
  if (/Linux|X11/i.test(ua)) return "linux";
  return "mac";
};
const noSubscribe = () => () => {};

// Server and first paint say macOS, Apple Silicon; the browser then reports the visitor's system.
// Browsers can't reliably tell Apple Silicon from Intel: Chromium can (userAgentData), Safari and
// Firefox can't, so those visitors get Apple Silicon plus an Intel link.
export function useOs(): Detected {
  const os = useSyncExternalStore(noSubscribe, detectOs, () => "mac" as Os);
  const [intel, setIntel] = useState(false);
  useEffect(() => {
    if (os !== "mac") return;
    const uad = (navigator as Navigator & { userAgentData?: { getHighEntropyValues: (h: string[]) => Promise<{ architecture?: string }> } }).userAgentData;
    uad?.getHighEntropyValues(["architecture"]).then(
      (v) => setIntel(v.architecture === "x86"),
      () => {},
    );
  }, [os]);
  return { os, intel };
}

const target = ({ os, intel }: Detected) =>
  os === "windows"
    ? { name: "Windows", href: site.downloadWindows, Icon: IconBrandWindows }
    : os === "linux"
      ? { name: "Linux", href: site.downloadLinux, Icon: Terminal }
      : { name: "macOS", href: intel ? site.downloadIntel : site.download, Icon: IconBrandApple };

// The primary download button for the visitor's system.
export function DownloadLink({
  short,
  icon,
  className,
  ...props
}: { short?: boolean; icon?: boolean } & React.ComponentProps<"a">) {
  const t = target(useOs());
  return (
    <a {...props} href={t.href} className={className}>
      {icon && <t.Icon className="size-4" />}
      {short ? "Download" : `Download for ${t.name}`}
    </a>
  );
}

// "Also available for ..." line under the hero button.
export function DownloadNote() {
  const detected = useOs();
  const links = {
    macSilicon: <a key="s" href={site.download}>Apple Silicon</a>,
    macIntel: <a key="i" href={site.downloadIntel}>Intel Mac</a>,
    windows: <a key="w" href={site.downloadWindows}>Windows</a>,
    linux: <a key="l" href={site.downloadLinux}>Linux</a>,
    all: <a key="a" href={site.downloads}>All downloads</a>,
  };
  const list =
    detected.os === "windows"
      ? [links.macSilicon, links.macIntel, links.linux, links.all]
      : detected.os === "linux"
        ? [links.macSilicon, links.macIntel, links.windows, links.all]
        : detected.intel
          ? [links.macSilicon, links.windows, links.linux, links.all]
          : [links.macIntel, links.windows, links.linux, links.all];
  const lead = detected.os === "mac" ? (detected.intel ? "For Intel Macs" : "For Apple Silicon Macs") : "Also for";
  return (
    <>
      {lead}
      {list.map((item, i) => (
        <span key={item.key}>{i === 0 && detected.os !== "mac" ? " " : " · "}{item}</span>
      ))}
    </>
  );
}
