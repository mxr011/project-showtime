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
 *   0 → 35%  the reel opens from a framed window to full-bleed. The window starts above the
 *            name and its bottom edge pushes the name down off the stage, a fixed gap ahead,
 *            so footage (and any supers in it) never sits under the type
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

      // Geometry, measured untransformed (offsets ignore transforms) and again on refresh.
      const stage = root.current!.firstElementChild as HTMLElement;
      const identity = q(".hero-identity")[0] as HTMLElement;
      const kicker = q(".hero-kicker")[0] as HTMLElement;
      const TOP = 12;
      const GAP = 32;
      let H = 0;
      let nameTop = 0;
      let bottom0 = 50;
      const measure = () => {
        H = stage.clientHeight;
        nameTop = identity.offsetTop + kicker.offsetTop;
        // window ends GAP above the kicker, but stays at least 20% tall on short screens
        bottom0 = Math.min(100 - TOP - 20, ((H - nameTop + GAP) / H) * 100);
      };
      measure();
      ScrollTrigger.addEventListener("refreshInit", measure);

      const open = { p: 0 };
      const reelEl = q(".hero-reel")[0] as HTMLElement;
      const ease2 = gsap.parseEase("power2.inOut");
      const apply = () => {
        const e = ease2(open.p);
        const t = TOP * (1 - e);
        const b = bottom0 * (1 - e);
        reelEl.style.clipPath = `inset(${t}% ${5 * (1 - e)}% ${b}% ${46 * (1 - e)}%)`;
        const edge = H * (1 - b / 100);
        gsap.set(identity, { y: Math.max(0, edge + GAP - nameTop) });
      };
      apply();
      ScrollTrigger.addEventListener("refresh", apply);

      // Scroll: one scrubbed timeline across the stuck range of the section.
      const fade = { v: 1 };
      gsap
        .timeline({
          defaults: { ease: "none" },
          scrollTrigger: { trigger: root.current, start: "top top", end: "bottom bottom", scrub: 0.6 },
        })
        .fromTo(open, { p: 0 }, { p: 1, duration: 0.35, onUpdate: apply }, 0)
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
      return () => {
        ScrollTrigger.removeEventListener("refreshInit", measure);
        ScrollTrigger.removeEventListener("refresh", apply);
        reelEl.style.clipPath = "";
      };
    });
    return () => {
      mm.revert();
    };
  });

  return (
    <section ref={root} aria-labelledby="identity" className="relative md:h-[300svh]">
      <div className="relative flex flex-col md:sticky md:top-0 md:block md:h-svh md:overflow-hidden">
        <div className="hero-identity wrap order-1 pt-[calc(var(--header-h)+4rem)] pb-8 md:pointer-events-none md:absolute md:inset-x-0 md:bottom-0 md:z-10 md:pb-10">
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
