/**
 * Content model for Project Showtime.
 * Project entries live as JSON in content/projects/<slug>.json and are
 * validated against these types by lib/content/schema.ts.
 */

export const CATEGORIES = [
  { slug: "motion-design", label: "Motion Design" },
  { slug: "commercial", label: "Commercial" },
  { slug: "music", label: "Music" },
  { slug: "experiments", label: "Experiments" },
] as const;

export type CategorySlug = (typeof CATEGORIES)[number]["slug"];

/**
 * `src` is either a site path under /public (e.g. "/media/projects/x/poster.jpg")
 * or an absolute https URL (external hosting). Local paths are checked for existence.
 */
export type ImageMedia = {
  type: "image";
  src: string;
  alt: string;
  width: number;
  height: number;
  caption?: string;
};

export type VideoMedia = {
  type: "video";
  src: string;            // compressed web MP4 (H.264), local or https
  mobileSrc?: string;     // lighter encode for < 48rem viewports
  poster: string;         // still frame, always required (layout + LCP + fallback)
  alt: string;            // describes the content for screen readers
  width: number;
  height: number;
  caption?: string;
  /** silent loop (preview / gallery) vs. a film with sound and controls */
  mode?: "loop" | "film";
};

export type EmbedMedia = {
  type: "embed";
  provider: "vimeo" | "youtube" | "other";
  url: string;            // embeddable player URL
  poster: string;
  title: string;
  width: number;
  height: number;
  caption?: string;
};

export type Media = ImageMedia | VideoMedia | EmbedMedia;

export type Credit = { role: string; name: string; url?: string };

export type Project = {
  slug: string;
  title: string;
  category: CategorySlug;
  year: number;
  /** one-line summary for cards, meta description and OG */
  summary: string;
  /** long-form description, one string per paragraph */
  description: string[];
  /** creative role(s), e.g. ["Direction", "Motion Design"] */
  role: string[];
  client?: string;
  credits?: Credit[];
  /** awards and shortlists; any entry marks the project as award-winning across the site */
  awards?: Award[];
  featured: boolean;
  /** lower = earlier. Shared ordering across homepage and archive. */
  order: number;
  /** still used in cards and as poster fallback */
  thumbnail: ImageMedia;
  /** optional silent loop shown on hover / in featured sections */
  preview?: VideoMedia;
  /** main piece at the top of the project page */
  hero: Media;
  gallery?: Media[];
  tags?: string[];
  links?: { label: string; url: string }[];
  /** drafts are validated but excluded from the site */
  draft?: boolean;
};

export type Award = {
  /** the award show, e.g. "Bookmarks Awards" */
  show: string;
  /** the result, e.g. "Bronze", "Finalist" */
  result: string;
  category?: string;
  year: number;
};

/** Short label for the award mark, e.g. "Bronze · Bookmarks Awards 2022". */
export const awardLabel = (a: Award) => `${a.result} · ${a.show} ${a.year}`;

export const categoryLabel = (slug: CategorySlug): string =>
  CATEGORIES.find((c) => c.slug === slug)?.label ?? slug;
