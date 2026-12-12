"use client";

import { useRef, type ReactNode } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useGsap } from "@/lib/useGsap";
import { duration, ease } from "@/lib/motion";

gsap.registerPlugin(ScrollTrigger);

/**
 * Media wipe: the frame opens upward from the bottom edge while its content
 * settles from a slight zoom, like a cut into the shot. Visible without JS.
 */
export function ClipReveal({ children, className = "" }: { children: ReactNode; className?: string }) {
  const ref = useRef<HTMLDivElement>(null);

  useGsap(ref, ({ reduced }) => {
    if (reduced) return;
    const el = ref.current!;
    const inner = el.firstElementChild;
    const tl = gsap.timeline({ scrollTrigger: { trigger: el, start: "top 88%", once: true } });
    tl.fromTo(el, { clipPath: "inset(100% 0% 0% 0%)" }, { clipPath: "inset(0% 0% 0% 0%)", duration: duration.cinematic, ease: ease.inOut });
    if (inner) tl.fromTo(inner, { scale: 1.18 }, { scale: 1, duration: duration.cinematic * 1.2, ease: ease.out }, 0);
  });

  return (
    <div ref={ref} className={`overflow-hidden ${className}`}>
      <div className="relative h-full w-full">{children}</div>
    </div>
  );
}
