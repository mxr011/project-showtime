/**
 * Site-wide content: identity, copy, navigation, contact, showreel.
 * Edit copy here; components read from this file and never hard-code text.
 * Values marked TODO are placeholders to replace in Phase 6 (content population).
 */
import type { VideoMedia } from "@/lib/content/types";

export const site = {
  name: "Marlon Mosadi",
  shortName: "MMM",
  title: "Marlon Mosadi: Motion Design",
  // TODO: final positioning line
  tagline: "Motion is the medium. Expression is the identity.",
  description:
    "Portfolio of Marlon Mosadi: motion design, animation, commercial, music visuals and experimental work.",
  location: "TODO: City, Country",

  // TODO: final introduction copy
  intro:
    "I design motion for brands, artists and ideas: typography that moves, images that cut on the beat, and systems that hold their shape at any speed.",

  about: {
    // TODO: final about copy
    lead: "Motion designer and animator working across commercial, music and experimental image-making.",
    body: [
      "Placeholder paragraph: practice, background and approach.",
      "Placeholder paragraph: services, collaborators and selected clients.",
    ],
    services: ["Motion Design", "Animation", "Art Direction", "Title Design", "Music Visuals"],
  },

  contact: {
    // TODO: real public contact address and profiles
    email: "hello@example.com",
    links: [
      { label: "Instagram", url: "https://instagram.com/" },
      { label: "Vimeo", url: "https://vimeo.com/" },
      { label: "LinkedIn", url: "https://linkedin.com/" },
    ],
    availability: "TODO: availability line",
  },

  nav: [
    { label: "Work", href: "/work" },
    { label: "About", href: "/about" },
    { label: "Contact", href: "/contact" },
  ],

  /**
   * Homepage showreel. `src` may be a local compressed MP4 under
   * /public/media/showreel or an https URL from dedicated video hosting.
   * Leave `src` empty to show only the poster (e.g. before the reel is ready).
   */
  showreel: {
    type: "video",
    src: "", // TODO: /media/showreel/showreel-1080.mp4 or external URL
    mobileSrc: undefined,
    poster: "/media/placeholder/showreel-poster.svg",
    alt: "Showreel: a montage of selected motion design work",
    width: 1920,
    height: 1080,
    mode: "loop",
  } satisfies VideoMedia,
} as const;

/** Canonical public address. Update when the production domain changes. */
export const PRODUCTION_URL = "https://marlon-mosadi.vercel.app";

/**
 * Absolute base URL for metadata, sitemap and robots.
 * Override → production canonical → this preview deployment → local dev.
 */
export function siteUrl(): string {
  if (process.env.NEXT_PUBLIC_SITE_URL) return process.env.NEXT_PUBLIC_SITE_URL;
  if (process.env.VERCEL_ENV === "production") return PRODUCTION_URL;
  if (process.env.VERCEL_URL) return `https://${process.env.VERCEL_URL}`;
  return "http://localhost:3000";
}
