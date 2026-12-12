import type { Metadata } from "next";
import { site } from "@/content/site";

type Image = { url: string; width: number; height: number; alt?: string };

/**
 * Per-page metadata: canonical URL (resolved against metadataBase), Open Graph and X card.
 * Pages without `images` use the art-directed card from app/opengraph-image.tsx and
 * app/twitter-image.tsx. (A page that sets openGraph does not inherit the file-based image,
 * so it is referenced explicitly.)
 */
const CARD = { width: 1200, height: 630, alt: site.title };
export function pageMeta({ path, title, description, images }: { path: string; title?: string; description: string; images?: Image[] }): Metadata {
  const fullTitle = title ? `${title} | ${site.name}` : site.title;
  return {
    ...(title ? { title } : {}),
    description,
    alternates: { canonical: path },
    openGraph: { type: "website", siteName: site.name, url: path, title: fullTitle, description, images: images ?? [{ url: "/opengraph-image", ...CARD }] },
    twitter: { card: "summary_large_image", title: fullTitle, description, images: images ?? [{ url: "/twitter-image", ...CARD }] },
  };
}
