/**
 * Site-wide content: identity, copy, navigation, contact, showreel.
 * Edit copy here; components read from this file and never hard-code text.
 * Optional values left empty ("" or []) are simply not rendered.
 */
import type { VideoMedia } from "@/lib/content/types";

export const site = {
  name: "Marlon Mosadi",
  shortName: "MMM",
  title: "Marlon Mosadi: Motion Design & Animation",
  /** Small line above the name in the homepage hero. */
  kicker: "Motion Design · Animation",
  // TODO: final positioning line
  tagline: "Motion is the medium. Expression is the identity.",
  description:
    "Portfolio of Marlon Mosadi, motion designer and animator in Johannesburg: commercials, social and digital work for brands.",
  /** Optional, e.g. "Johannesburg, South Africa". Empty = hidden. */
  location: "Johannesburg, South Africa",

  // TODO: final introduction copy
  intro:
    "I design and animate for brands, artists and ideas: typography that moves, images that cut on the beat, and systems that hold their shape at any speed.",

  about: {
    lead: "I’m Marlon Mosadi, a motion designer, animator and video editor. I make type, image and edit move with intent.",
    body: [
      "I’ve worked with agencies including Ogilvy, VML and Boomtown on campaigns for brands such as Vodacom, KFC, Tanqueray and Wimpy: commercials, in-store screens and the social feeds where most people actually watch.",
      "Most of the work is built for motion first: kinetic type, product moments that land on the beat, app walkthroughs and numbers that read at a glance. Some of it is led by the edit, like the film for Vodacom’s brand manifesto launch.",
    ],
    services: ["Motion Design", "Animation", "Video Editing", "Kinetic Typography", "Social & Digital Content", "UI & Data Motion"],
  },

  contact: {
    email: "mosadi2327@gmail.com",
    /** Public profiles, e.g. { label: "Instagram", url: "https://instagram.com/handle" }. Empty = hidden. */
    links: [
      { label: "LinkedIn", url: "https://www.linkedin.com/in/marlon-mosadi-89329275/" },
      { label: "Behance", url: "https://www.behance.net/marlonmosadi" },
    ] as { label: string; url: string }[],
    /** Optional, e.g. "Available for freelance from March". Empty = hidden. */
    availability: "Available now for new projects and roles",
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
    src: "/media/showreel/showreel-1080.mp4",
    mobileSrc: "/media/showreel/showreel-540.mp4",
    poster: "/media/showreel/showreel-poster.jpg",
    alt: "Showreel: a montage of selected motion design and animation work",
    width: 1920,
    height: 1080,
    mode: "loop",
  } satisfies VideoMedia,

  /**
   * Full-length reel with sound, opened from the hero's "Full reel" button
   * (the hero keeps the short loop above). Intro and end cards are trimmed off.
   */
  fullReel: {
    /** shown on the button and in the player, m:ss */
    length: "1:17",
    media: {
      type: "video",
      src: "/media/showreel/showreel-full-1080.mp4",
      mobileSrc: "/media/showreel/showreel-full-960.mp4",
      poster: "/media/showreel/showreel-full-poster.jpg",
      alt: "Full showreel with sound: a montage of selected motion design and animation work",
      width: 1920,
      height: 1080,
      mode: "film",
    } satisfies VideoMedia,
  },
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
