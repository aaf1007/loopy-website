"use client";

import { Captions, Check, Copy } from "lucide-react";
import { useEffect, useRef, useState } from "react";

import type { Demo } from "./demos";

export function DemoPlayer({ demo }: { demo: Pick<Demo, "id" | "title" | "aspectRatio" | "caption" | "duration"> }) {
  const video = useRef<HTMLVideoElement>(null);
  const captionTrack = useRef<HTMLTrackElement>(null);
  const [captions, setCaptions] = useState(false);
  const [unavailable, setUnavailable] = useState(false);
  const [manualStart, setManualStart] = useState(false);
  const source = `/preview/${demo.id}`;

  useEffect(() => {
    const player = video.current;
    if (!player) return;
    const motion = window.matchMedia("(prefers-reduced-motion: reduce)");
    let visible = false;
    let optedIn = false;

    function syncPlayback(): void {
      if (!player) return;
      if (motion.matches && !optedIn) {
        player.pause();
        setManualStart(true);
      } else if (visible && !document.hidden) {
        player.play().catch((error: DOMException) => {
          if (error.name === "NotAllowedError") setManualStart(true);
        });
      } else {
        player.pause();
      }
    }

    function onMotionChange(): void {
      optedIn = false;
      syncPlayback();
    }

    function onPlay(): void {
      optedIn = true;
      setManualStart(false);
    }

    const observer = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting;
      syncPlayback();
    });
    observer.observe(player);
    player.addEventListener("play", onPlay);
    motion.addEventListener("change", onMotionChange);
    document.addEventListener("visibilitychange", syncPlayback);
    return () => {
      observer.disconnect();
      player.removeEventListener("play", onPlay);
      motion.removeEventListener("change", onMotionChange);
      document.removeEventListener("visibilitychange", syncPlayback);
      player.pause();
    };
  }, []);

  useEffect(() => {
    const track = captionTrack.current?.track;
    if (track) track.mode = captions ? "showing" : "disabled";
  }, [captions]);

  return (
    <figure>
      <figcaption className="flex min-h-10 flex-wrap items-center justify-between gap-x-3 pb-3 text-sm text-navy-soft">
        <span className="text-balance">{demo.caption}</span>
        {unavailable ? (
          <span role="status">Video unavailable. See the written walkthrough.</span>
        ) : (
          <span className="flex items-center gap-2">
            {manualStart && (
              <button
                type="button"
                className="min-h-10 cursor-pointer underline underline-offset-4"
                onClick={() => video.current?.play().catch(() => setUnavailable(true))}
              >
                Play demo<span className="sr-only"> — {demo.title}</span>
              </button>
            )}
            <span className="font-mono text-xs">{demo.duration}</span>
            <button
              type="button"
              aria-label={`English captions for ${demo.title}`}
              aria-pressed={captions}
              onClick={() => setCaptions((enabled) => !enabled)}
              className="grid size-10 cursor-pointer place-items-center rounded-sm hover:bg-foreground/5 aria-pressed:bg-foreground/10 aria-pressed:text-navy"
            >
              <Captions className="size-5" />
            </button>
          </span>
        )}
      </figcaption>
      <video
        ref={video}
        className="pointer-events-none block w-full rounded-md bg-black"
        style={{ aspectRatio: demo.aspectRatio }}
        aria-label={`${demo.title} demo`}
        src={`${source}.mp4`}
        poster={`${source}.webp`}
        muted
        loop
        disablePictureInPicture
        playsInline
        preload="none"
        onError={() => setUnavailable(true)}
      >
        <track ref={captionTrack} kind="captions" src={`${source}.vtt`} srcLang="en" label="English" />
      </video>
    </figure>
  );
}

export function CopyPrompt({ prompt }: { prompt: string }) {
  const [result, setResult] = useState<"Copy prompt" | "Copied" | "Select the text to copy manually">("Copy prompt");
  async function copy(): Promise<void> {
    try {
      await navigator.clipboard.writeText(prompt);
      setResult("Copied");
    } catch {
      setResult("Select the text to copy manually");
    }
  }

  return (
    <div className="mt-6 flex flex-col items-start gap-4 rounded-[3px] border border-line bg-surface p-4 sm:flex-row sm:items-center">
      <p className="select-all text-sm leading-relaxed">{prompt}</p>
      <button
        type="button"
        onClick={copy}
        aria-live="polite"
        className="flex min-h-10 cursor-pointer items-center gap-2 rounded-[3px] border border-line bg-background px-3 text-sm font-medium hover:bg-foreground/5 sm:max-w-44 sm:shrink-0"
      >
        {result === "Copied" ? <Check className="size-4" /> : <Copy className="size-4" />} {result}
      </button>
    </div>
  );
}
