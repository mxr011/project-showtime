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
      <LazyVideo media={media} priority onReady={handleReady} />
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
      <ReelButton onClick={togglePlay} pressed={!playing} label={playing ? "Pause showreel" : "Play showreel"}>
        <span className="inline-block min-w-[6ch] whitespace-nowrap text-left">{playing ? "Pause" : "Play"}</span>
      </ReelButton>
      <ReelButton onClick={toggleSound} pressed={!muted} label={muted ? "Turn sound on" : "Turn sound off"} accent={!muted}>
        <span className="inline-block min-w-[10ch] whitespace-nowrap text-left">Sound {muted ? "off" : "on"}</span>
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

function ReelButton({
  children,
  onClick,
  pressed,
  label,
  accent = false,
}: {
  children: ReactNode;
  onClick: () => void;
  pressed: boolean;
  label: string;
  accent?: boolean;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      aria-pressed={pressed}
      aria-label={label}
      className={`meta flex items-center gap-2 px-3 py-2 transition-colors duration-(--duration-fast) ${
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
