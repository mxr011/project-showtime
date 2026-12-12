"use client";

import { useRef, type ElementType } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { SplitText } from "@/components/type/SplitText";
import { useGsap } from "@/lib/useGsap";
import { duration, ease, stagger as staggerT } from "@/lib/motion";

gsap.registerPlugin(ScrollTrigger);

/**
 * Typographic reveal: units rise out of their masks.
 * trigger="load" plays on mount (identity); trigger="scroll" plays when in view.
 * Hidden-before-hydration state is CSS-only ([data-split-pending] under .js),
 * with a CSS fallback that reveals the text if JS never takes over.
 */
export function SplitReveal({
  text,
  by = "words",
  as = "p",
  className = "",
  trigger = "scroll",
  delay = 0,
  id,
}: {
  text: string;
  by?: "chars" | "words";
  as?: ElementType;
  className?: string;
  trigger?: "load" | "scroll";
  delay?: number;
  id?: string;
}) {
  const ref = useRef<HTMLElement>(null);

  useGsap(ref, ({ reduced }) => {
    const el = ref.current!;
    const units = el.querySelectorAll(".split-unit");
    // Drop the CSS start-state BEFORE GSAP reads transforms, otherwise GSAP
    // absorbs the CSS offset as a permanent "y". Same tick, so nothing paints.
    el.removeAttribute("data-split-pending");
    if (reduced) return;
    gsap.fromTo(units, { y: 0, yPercent: 110 }, {
      y: 0,
      yPercent: 0,
      duration: by === "chars" ? duration.cinematic : duration.slow,
      ease: ease.out,
      stagger: by === "chars" ? 0.035 : staggerT.tight,
      delay,
      scrollTrigger: trigger === "scroll" ? { trigger: el, start: "top 85%", once: true } : undefined,
    });
  });

  return <SplitText ref={ref} data-split-pending="" text={text} by={by} as={as} className={className} id={id} />;
}
