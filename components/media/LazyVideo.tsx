"use client";

import { useEffect, useRef } from "react";
import { preload } from "react-dom";
import { getImageProps } from "next/image";
import type { VideoMedia } from "@/lib/content/types";
import { REDUCED_MOTION_QUERY } from "@/lib/motion";

type Props = {
  media: VideoMedia;
  className?: string;
  /** load immediately (above the fold), otherwise load when near the viewport */
  priority?: boolean;
  /** autoplay muted loop when visible; ignored under reduced motion */
  autoPlay?: boolean;
  /** exposes the element once its source is attached (e.g. showreel sound control) */
  onReady?: (el: HTMLVideoElement) => void;
  /** share of the element that must be visible to play. Masked videos (the windowed hero
   *  reel, whose clip-path counts) need a lower value. */
  visibleThreshold?: number;
};

const MOBILE_QUERY = "(max-width: 47.99rem)";

/** Data saver on, or a 2G-class connection: show the poster and let the visitor start playback. */
function prefersLessData() {
  const c = (navigator as Navigator & { connection?: { saveData?: boolean; effectiveType?: string } }).connection;
  return !!c && (c.saveData === true || /(^|-)2g$/.test(c.effectiveType ?? ""));
}

/** Run after the page has loaded and the main thread is idle, so the poster (LCP) paints first. */
function afterLoadIdle(fn: () => void) {
  let cancelled = false;
  let idleId: number | undefined;
  let timer: number | undefined;
  const run = () => {
    if (cancelled) return;
    if (typeof window.requestIdleCallback === "function") idleId = window.requestIdleCallback(() => !cancelled && fn(), { timeout: 1200 });
    else timer = window.setTimeout(() => !cancelled && fn(), 200);
  };
  if (document.readyState === "complete") run();
  else window.addEventListener("load", run, { once: true });
  return () => {
    cancelled = true;
    window.removeEventListener("load", run);
    if (idleId !== undefined) window.cancelIdleCallback(idleId);
    if (timer !== undefined) window.clearTimeout(timer);
  };
}

/** Posters go through the image optimiser (AVIF/WebP, capped size) instead of the raw file. */
function posterUrl(media: VideoMedia) {
  if (!media.poster || media.poster.endsWith(".svg")) return media.poster;
  const width = Math.min(media.width, 960); // 960 CSS px → optimiser serves the 2x (≈1920) variant at most
  return getImageProps({ src: media.poster, alt: "", width, height: Math.round((width * media.height) / media.width), quality: 75 }).props.src;
}

/**
 * Performance-first video:
 * – poster renders immediately (no layout shift: aspect ratio from width/height)
 * – source attaches only when near the viewport (`priority`: right after page load,
 *   once the main thread is idle, so it never competes with the poster)
 * – mobile viewports get `mobileSrc` when provided
 * – plays only while visible, pauses off-screen and when the tab is hidden
 * – reduced motion or data saver / 2G: no autoplay and nothing preloaded; poster stays
 *   until the visitor presses play
 * – films (with sound, controls) never preload more than metadata until played
 */
export function LazyVideo({ media, className = "", priority = false, autoPlay = true, onReady, visibleThreshold = 0.15 }: Props) {
  const ref = useRef<HTMLVideoElement>(null);
  const isFilm = media.mode === "film";
  const poster = posterUrl(media);
  // Above-the-fold poster is usually the LCP element: fetch it early.
  if (priority && poster) preload(poster, { as: "image", fetchPriority: "high" });

  useEffect(() => {
    const el = ref.current;
    if (!el || !media.src) return;
    const cleanups: (() => void)[] = [];
    const willAutoplay =
      autoPlay && media.mode !== "film" && !window.matchMedia(REDUCED_MOTION_QUERY).matches && !prefersLessData();

    const startPlayback = () => {
      if (!willAutoplay) return;
      const io = new IntersectionObserver(
        ([entry]) => (entry.isIntersecting ? el.play().catch(() => {}) : el.pause()),
        { threshold: visibleThreshold },
      );
      io.observe(el);
      const onVis = () => document.hidden && el.pause();
      document.addEventListener("visibilitychange", onVis);
      cleanups.push(() => io.disconnect(), () => document.removeEventListener("visibilitychange", onVis));
    };

    const attach = () => {
      // Only an above-the-fold autoplaying video buffers ahead; other loops load when play()
      // starts them on screen, films load metadata only.
      el.preload = media.mode === "film" ? "metadata" : priority && willAutoplay ? "auto" : "none";
      el.src = media.mobileSrc && window.matchMedia(MOBILE_QUERY).matches ? media.mobileSrc : media.src;
      onReady?.(el);
      startPlayback();
    };

    if (priority) cleanups.push(afterLoadIdle(attach));
    else {
      const io = new IntersectionObserver(
        (entries) => {
          if (entries.some((e) => e.isIntersecting)) {
            io.disconnect();
            attach();
          }
        },
        { rootMargin: "50% 0px" },
      );
      io.observe(el);
      cleanups.push(() => io.disconnect());
    }

    return () => {
      cleanups.forEach((fn) => fn());
      el.pause();
    };
  }, [media.src, media.mobileSrc, media.mode, priority, autoPlay, onReady, visibleThreshold]);

  return (
    <video
      ref={ref}
      className={`h-full w-full object-cover ${className}`}
      style={{ aspectRatio: `${media.width} / ${media.height}` }}
      poster={poster}
      width={media.width}
      height={media.height}
      muted={!isFilm}
      loop={!isFilm}
      playsInline
      controls={isFilm}
      preload={isFilm ? "metadata" : "none"}
      aria-label={media.alt}
    />
  );
}
