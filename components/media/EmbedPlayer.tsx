"use client";

import Image from "next/image";
import { useState } from "react";
import type { EmbedMedia } from "@/lib/content/types";

/** Click-to-load embed: no third-party JS until the visitor asks for it. */
export function EmbedPlayer({ media }: { media: EmbedMedia }) {
  const [active, setActive] = useState(false);
  const ratio = `${media.width} / ${media.height}`;

  if (active) {
    const url = new URL(media.url);
    url.searchParams.set("autoplay", "1");
    return (
      <iframe
        src={url.toString()}
        title={media.title}
        style={{ aspectRatio: ratio }}
        className="h-auto w-full"
        allow="autoplay; fullscreen; picture-in-picture"
        allowFullScreen
      />
    );
  }

  return (
    <button
      type="button"
      onClick={() => setActive(true)}
      className="group relative block w-full overflow-hidden bg-surface"
      style={{ aspectRatio: ratio }}
      aria-label={`Play: ${media.title}`}
    >
      <Image src={media.poster} alt="" fill sizes="100vw" className="object-cover" />
      <span className="meta absolute bottom-4 left-4 bg-carbon px-3 py-2 text-bone transition-colors duration-(--duration-fast) group-hover:bg-signal group-hover:text-carbon">
        ▶ Play
      </span>
    </button>
  );
}
