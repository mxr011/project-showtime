"use client";

import { useRef, type ReactNode } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useGsap } from "@/lib/useGsap";
import { duration, ease, stagger } from "@/lib/motion";

gsap.registerPlugin(ScrollTrigger);

/**
 * Scroll reveal: children marked [data-reveal] rise and fade in when the
 * block enters the viewport. Content is fully visible without JS and under
 * reduced motion (styles are only applied by GSAP at runtime).
 */
export function Reveal({ children, className = "", as: Tag = "div" }: { children: ReactNode; className?: string; as?: "div" | "section" | "ul" }) {
  const ref = useRef<HTMLElement>(null);

  useGsap(ref, ({ reduced }) => {
    if (reduced) return;
    const targets = ref.current!.querySelectorAll("[data-reveal]");
    if (!targets.length) return;
    gsap.from(targets, {
      yPercent: 30,
      autoAlpha: 0,
      duration: duration.slow,
      ease: ease.out,
      stagger: stagger.base,
      scrollTrigger: { trigger: ref.current, start: "top 85%", once: true },
    });
  });

  return (
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    <Tag ref={ref as any} className={className}>
      {children}
    </Tag>
  );
}
