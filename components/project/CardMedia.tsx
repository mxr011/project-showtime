"use client";

import Image from "next/image";
import { useRef, useState } from "react";
import type { ImageMedia, VideoMedia } from "@/lib/content/types";
import { REDUCED_MOTION_QUERY } from "@/lib/motion";

/**
 * Thumbnail with an optional hover preview loop.
 * The preview source is only requested on first hover, only on devices that can
 * hover, and never under reduced motion. Touch devices keep the still.
 */
export function CardMedia({
  thumbnail,
  preview,
  sizes,
  priority = false,
  ratio,
  className = "",
}: {
  thumbnail: ImageMedia;
  preview?: VideoMedia;
  sizes: string;
  priority?: boolean;
  /** Force a frame ratio (e.g. "16 / 9") so grids line up; defaults to the thumbnail ratio. */
  ratio?: string;
  className?: string;
}) {
  const video = useRef<HTMLVideoElement>(null);
  const [src, setSrc] = useState<string | null>(null);
  const [visible, setVisible] = useState(false);

  const canPreview = () =>
    Boolean(preview?.src) &&
    window.matchMedia("(hover: hover) and (pointer: fine)").matches &&
    !window.matchMedia(REDUCED_MOTION_QUERY).matches;

  const enter = () => {
    if (!canPreview()) return;
    if (!src) setSrc(preview!.src);
    else video.current?.play().catch(() => {});
    setVisible(true);
  };
  const leave = () => {
    setVisible(false);
    video.current?.pause();
  };

  return (
    <div
      className={`relative overflow-hidden bg-surface ${className}`}
      style={{ aspectRatio: ratio ?? `${thumbnail.width} / ${thumbnail.height}` }}
      onPointerEnter={enter}
      onPointerLeave={leave}
    >
      <Image
        src={thumbnail.src}
        alt={thumbnail.alt}
        fill
        sizes={sizes}
        priority={priority}
        className="object-cover transition-transform duration-(--duration-slow) ease-(--ease-out-expo) group-hover:scale-[1.035] group-focus-visible:scale-[1.035]"
      />
      {src && (
        <video
          ref={video}
          src={src}
          muted
          loop
          playsInline
          autoPlay
          preload="auto"
          aria-hidden="true"
          tabIndex={-1}
          className={`absolute inset-0 h-full w-full object-cover transition-opacity duration-(--duration-base) ${visible ? "opacity-100" : "opacity-0"}`}
        />
      )}
    </div>
  );
}
