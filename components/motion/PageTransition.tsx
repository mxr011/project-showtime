"use client";

import { useRef, type ReactNode } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useGsap } from "@/lib/useGsap";
import { duration, ease } from "@/lib/motion";

// The first page a visitor lands on must never be delayed by a transition
// (no loading-screen feel); only client-side navigations animate.
let hasNavigated = false;

/**
 * Enter transition for client-side navigations, mounted per route by app/template.tsx.
 * A Carbon panel wipes off upward while the new page lifts into place.
 * Runs before paint (layout effect), so there is no flash; nothing is hidden in CSS,
 * so pages stay visible without JS. Skipped entirely under reduced motion.
 */
export function PageTransition({ children }: { children: ReactNode }) {
  const scope = useRef<HTMLDivElement>(null);

  useGsap(scope, ({ reduced }) => {
    const first = !hasNavigated;
    hasNavigated = true;
    if (first || reduced) return;

    gsap
      // Triggers created while the page was offset measure 60px off: re-measure once settled.
      .timeline({ onComplete: () => ScrollTrigger.refresh() })
      .fromTo(
        "[data-transition-panel]",
        { clipPath: "inset(0% 0% 0% 0%)" },
        { clipPath: "inset(0% 0% 100% 0%)", duration: duration.slow, ease: ease.inOut },
      )
      .fromTo(
        "[data-transition-page]",
        { y: 60 },
        { y: 0, duration: duration.cinematic, ease: ease.out, clearProps: "transform" },
        0.1,
      )
      .set("[data-transition-panel]", { display: "none" });
  });

  return (
    <div ref={scope}>
      <div data-transition-page>{children}</div>
      <div data-transition-panel aria-hidden="true" className="pointer-events-none fixed inset-0 z-40 hidden bg-carbon [.js_&]:block" style={{ clipPath: "inset(0% 0% 100% 0%)" }} />
    </div>
  );
}
