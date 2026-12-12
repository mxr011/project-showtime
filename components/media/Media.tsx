import Image from "next/image";
import type { Media as MediaT } from "@/lib/content/types";
import { LazyVideo } from "./LazyVideo";
import { EmbedPlayer } from "./EmbedPlayer";

type Props = {
  media: MediaT;
  /** responsive `sizes` hint for images: describe the rendered width */
  sizes?: string;
  priority?: boolean;
  className?: string;
  /** crop to the container instead of the media's own aspect ratio */
  fill?: boolean;
};

/**
 * One entry point for every piece of project media.
 * Images → next/image (AVIF/WebP, responsive srcset, lazy by default).
 * Videos → LazyVideo. Embeds → click-to-load EmbedPlayer.
 */
export function Media({ media, sizes = "100vw", priority = false, className = "", fill = false }: Props) {
  if (media.type === "image") {
    return fill ? (
      <Image src={media.src} alt={media.alt} fill sizes={sizes} priority={priority} className={`object-cover ${className}`} />
    ) : (
      <Image
        src={media.src}
        alt={media.alt}
        width={media.width}
        height={media.height}
        sizes={sizes}
        priority={priority}
        className={`h-auto w-full ${className}`}
      />
    );
  }
  if (media.type === "video") {
    return <LazyVideo media={media} priority={priority} className={fill ? `absolute inset-0 ${className}` : className} />;
  }
  return <EmbedPlayer media={media} />;
}
