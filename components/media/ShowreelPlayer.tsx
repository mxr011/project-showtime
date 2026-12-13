"use client";

import { useCallback, useEffect, useState, type ReactNode } from "react";
import type { VideoMedia } from "@/lib/content/types";
import { LazyVideo } from "./LazyVideo";

/**
 * Showreel video: muted autoplay loop (poster-only when `src` is empty).
 * Reduced motion: no autoplay; ShowreelControls' play button starts it on request.
 * Controls are separate (ShowreelControls) so layouts can place them outside
 * any clipping/masking applied to the video itself.
 */
export function ShowreelPlayer({
  media,
  className = "",
  onElement,
}: {
  media: VideoMedia;
  className?: string;
  onElement?: (el: HTMLVideoElement) => void;
}) {
  const handleReady = useCallback((el: HTMLVideoElement) => onElement?.(el), [onElement]);
  return (
    <div className={`relative h-full w-full ${className}`}>
      {/* plays as soon as any of it shows: in the desktop hero only a small window is visible */}
      <LazyVideo media={media} priority onReady={handleReady} visibleThreshold={0} />
    </div>
  );
}

/** Play/pause + sound toggle bound to a <video>. Renders nothing until a video is attached. */
export function ShowreelControls({ video, className = "" }: { video: HTMLVideoElement | null; className?: string }) {
  const [playing, setPlaying] = useState(false);
  const [muted, setMuted] = useState(true);

  // Mirror the element's real state (autoplay, off-screen pauses, etc.).
  useEffect(() => {
    if (!video) return;
    const sync = () => {
      setPlaying(!video.paused);
      setMuted(video.muted);
    };
    const events = ["play", "pause", "volumechange"] as const;
    events.forEach((e) => video.addEventListener(e, sync));
    return () => events.forEach((e) => video.removeEventListener(e, sync));
  }, [video]);

  if (!video) return null;

  const togglePlay = () => (video.paused ? video.play().catch(() => {}) : video.pause());
  const toggleSound = () => setSound(video, video.muted);

  return (
    <div className={`flex gap-2 ${className}`} role="group" aria-label="Showreel controls">
      <ReelButton onClick={togglePlay}>
        <span className="inline-block min-w-[6ch] whitespace-nowrap text-left">
          {playing ? "Pause" : "Play"}
          <span className="sr-only"> showreel</span>
        </span>
      </ReelButton>
      <ReelButton onClick={toggleSound} accent={!muted}>
        <span className="inline-block min-w-[10ch] whitespace-nowrap text-left">
          Sound {muted ? "off" : "on"}
          <span className="sr-only">{muted ? ", turn sound on" : ", turn sound off"}</span>
        </span>
        <SoundBars active={!muted && playing} />
      </ReelButton>
    </div>
  );
}

/** DOM writes live outside the component (props are immutable to React). */
function setSound(el: HTMLVideoElement, on: boolean) {
  el.muted = !on;
  if (on) {
    el.volume = 1;
    if (el.paused) el.play().catch(() => {});
  }
}

export function ReelButton({
  children,
  onClick,
  accent = false,
  className = "flex",
}: {
  children: ReactNode;
  onClick: () => void;
  accent?: boolean;
  /** display + hook classes; e.g. "hidden" for a button a layout reveals itself */
  className?: string;
}) {
  // The visible text is the accessible name (WCAG 2.5.3); it already states the current state,
  // so no aria-pressed (a changing label plus a pressed state would announce the state twice).
  return (
    <button
      type="button"
      onClick={onClick}
      className={`meta ${className} items-center gap-2 px-3 py-2 transition-colors duration-(--duration-fast) ${
        accent ? "bg-signal text-carbon" : "bg-carbon/85 text-bone hover:bg-bone hover:text-carbon"
      }`}
    >
      {children}
    </button>
  );
}

/** Four bars that move only while sound is actually playing (static otherwise). */
function SoundBars({ active }: { active: boolean }) {
  return (
    <span aria-hidden="true" className="flex h-2.5 items-end gap-[2px]">
      {[0.9, 0.5, 1, 0.7].map((h, i) => (
        <span
          key={i}
          className="w-[2px] origin-bottom bg-current"
          style={{
            height: `${h * 100}%`,
            animation: active ? `sound-bar 0.9s ${i * 0.12}s ease-in-out infinite alternate` : "none",
            transform: active ? undefined : "scaleY(0.3)",
          }}
        />
      ))}
    </span>
  );
}
