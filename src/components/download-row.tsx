import { IconDownload } from "@tabler/icons-react";

import { formatSize, type ReleaseAsset } from "@/lib/releases";

type DownloadRowProps = {
  label: string;
  kind: string;
  asset?: ReleaseAsset;
  fallback: string;
  primary?: boolean;
  channel?: string;
};

export function DownloadRow({ label, kind, asset, fallback, primary, channel }: DownloadRowProps) {
  const content = (
    <>
      <span className="flex min-w-0 items-baseline gap-2">
        <span className="font-medium">
          {channel && <span className="sr-only">{channel} </span>}
          {label}
        </span>
        <span className="font-mono text-xs opacity-80">{kind}</span>
      </span>
      <span className="flex shrink-0 items-center gap-2 text-xs opacity-80">
        {asset && <span className="hidden @[14rem]:inline">{formatSize(asset.size)}</span>}
        <IconDownload className="size-4 motion-safe:transition-transform motion-safe:group-hover:translate-y-0.5" />
      </span>
    </>
  );
  const base =
    "group @container flex h-11 items-center justify-between gap-3 rounded-[3px] border px-3.5 text-sm transition-colors";
  const style = primary
    ? "border-white/20 bg-black text-white hover:bg-[#262626]"
    : "border-line bg-foreground/5 text-navy hover:bg-foreground/10";
  return (
    <a href={asset?.url ?? fallback} className={`${base} ${style}`}>
      {content}
    </a>
  );
}
