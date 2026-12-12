"use client";

import { useCallback, useRef, useState } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import type { VideoMedia } from "@/lib/content/types";
import { useGsap } from "@/lib/useGsap";
import { duration, ease } from "@/lib/motion";
import { Meta } from "@/components/type/Meta";
import { SplitReveal } from "@/components/motion/SplitReveal";
import { ShowreelPlayer, ShowreelControls } from "@/components/media/ShowreelPlayer";

gsap.registerPlugin(ScrollTrigger);

const DESKTOP_MOTION = "(min-width: 48rem) and (prefers-reduced-motion: no-preference)";

/**
 * Opening sequence: identity → showreel → hand-off to the content that follows.
 *
 * Desktop (motion allowed), the section is 300svh with a sticky 100svh stage:
 *   0 → 35%  the reel opens from a framed window to full-bleed; the name lifts away
 *  35 → 50%  hold on the full-bleed reel
 *  50 → 100% the next section (pulled up by -100svh on the page) slides over the
 *            stage like a curtain; the reel recedes, dims, and its sound fades out
 * Mobile / reduced motion: no pinning or scrubbing, identity then a 16:9 reel.
 */
export function HomeHero({ name, kicker, reel }: { name: string; kicker: string; reel: VideoMedia }) {
  const root = useRef<HTMLElement>(null);
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const [video, setVideo] = useState<HTMLVideoElement | null>(null);

  const onElement = useCallback((el: HTMLVideoElement) => {
    videoRef.current = el;
    setVideo(el);
  }, []);

  useGsap(root, () => {
    const mm = gsap.matchMedia();
    mm.add(DESKTOP_MOTION, () => {
      const q = gsap.utils.selector(root);

      // Load: restrained entrance after the name starts rising.
      gsap.from(q(".hero-reel-inner"), { autoAlpha: 0, scale: 1.08, duration: duration.cinematic, ease: ease.out, delay: 0.35 });
      gsap.from(q(".hero-kicker, .hero-controls"), { autoAlpha: 0, duration: duration.slow, ease: ease.soft, delay: 0.9 });

      // Scroll: one scrubbed timeline across the stuck range of the section.
      const fade = { v: 1 };
      gsap
        .timeline({
          defaults: { ease: "none" },
          scrollTrigger: { trigger: root.current, start: "top top", end: "bottom bottom", scrub: 0.6 },
        })
        .fromTo(q(".hero-reel"), { clipPath: "inset(14% 5% 40% 46%)" }, { clipPath: "inset(0% 0% 0% 0%)", ease: "power2.inOut", duration: 0.35 }, 0)
        .to(q(".hero-identity"), { yPercent: -30, autoAlpha: 0, ease: "power1.in", duration: 0.25 }, 0.04)
        .to(q(".hero-reel"), { scale: 0.88, filter: "brightness(0.3)", duration: 0.5 }, 0.5)
        .to(
          fade,
          {
            v: 0,
            duration: 0.5,
            onUpdate: () => {
              const v = videoRef.current;
              if (v && !v.muted) v.volume = fade.v;
            },
          },
          0.5,
        );
    });
    return () => mm.revert();
  });

  return (
    <section ref={root} aria-labelledby="identity" className="relative md:h-[300svh]">
      <div className="relative flex flex-col md:sticky md:top-0 md:block md:h-svh md:overflow-hidden">
        <div className="hero-identity wrap order-1 pt-[calc(var(--header-h)+4rem)] pb-8 md:pointer-events-none md:absolute md:inset-x-0 md:bottom-0 md:z-10 md:pb-10 md:mix-blend-difference">
          <Meta className="hero-kicker mb-4 block md:mb-6" tone="bone">
            {kicker}
          </Meta>
          <SplitReveal text={name} by="chars" as="h1" trigger="load" id="identity" className="text-mega display-type text-bone" />
        </div>

        <div className="hero-reel relative order-2 aspect-video w-full origin-center md:absolute md:inset-0 md:aspect-auto">
          <div className="hero-reel-inner h-full w-full">
            <ShowreelPlayer media={reel} onElement={onElement} />
          </div>
        </div>

        <ShowreelControls
          video={video}
          className="hero-controls absolute right-(--spacing-gutter) bottom-4 z-20 md:top-[calc(var(--header-h)+1rem)] md:bottom-auto"
        />
      </div>
    </section>
  );
}
