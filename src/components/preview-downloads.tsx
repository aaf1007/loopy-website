import { IconArrowUpRight } from "@tabler/icons-react";
import Link from "next/link";

import { DownloadRow } from "@/components/download-row";
import { previewInstallers, type Release } from "@/lib/releases";
import { site } from "@/lib/site";

export function PreviewDownloads({ release }: { release: Release | null }) {
  if (!release) {
    return (
      <p className="text-sm leading-relaxed text-navy-soft">
        Preview downloads are currently unavailable.{" "}
        <Link href={`${site.downloads}#stable`} className="text-navy underline underline-offset-4">
          Download Stable
        </Link>
      </p>
    );
  }

  return (
    <div className="flex flex-col gap-2">
      <a
        href={release.url}
        className="mb-1 inline-flex items-center gap-1 text-sm wrap-anywhere text-navy-soft hover:underline"
      >
        {release.tag} <IconArrowUpRight className="size-4 shrink-0" />
      </a>
      {previewInstallers.map(({ label, name }) => (
        <DownloadRow
          key={name}
          label={label}
          kind=".dmg"
          channel="Loopy Preview for"
          asset={release.assets.find((asset) => asset.name === name)}
          fallback={release.url}
        />
      ))}
    </div>
  );
}
