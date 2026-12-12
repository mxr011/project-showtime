/**
 * Motion tokens for GSAP. Mirrors the CSS tokens in app/globals.css (@theme).
 * Durations are in seconds (GSAP convention).
 */
export const ease = {
  out: "expo.out", //        --ease-out-expo
  inOut: "power4.inOut", //  --ease-in-out-quart
  soft: "power3.out", //     --ease-out-quart
} as const;

export const duration = {
  fast: 0.2,
  base: 0.45,
  slow: 0.9,
  cinematic: 1.4,
} as const;

export const stagger = {
  tight: 0.04,
  base: 0.08,
  loose: 0.14,
} as const;

export const REDUCED_MOTION_QUERY = "(prefers-reduced-motion: reduce)";

export function prefersReducedMotion(): boolean {
  if (typeof window === "undefined") return false;
  return window.matchMedia(REDUCED_MOTION_QUERY).matches;
}
