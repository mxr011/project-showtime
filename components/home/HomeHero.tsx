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
import { FullReel } from "@/components/media/FullReel";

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
 *
 * The hero plays the short ambient loop; "Full reel" opens the long cut with sound
 * (FullReel). On desktop a cue under the window ("Scroll to expand") tells visitors the
 * reel opens on scroll; it fades out as soon as they start.
 */
export function HomeHero({
  name,
  kicker,
  reel,
  fullReel,
}: {
  name: string;
  kicker: string;
  reel: VideoMedia;
  fullReel: { media: VideoMedia; length: string };
}) {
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
      gsap.from(q(".hero-kicker, .hero-controls, .hero-frame-ui"), { autoAlpha: 0, duration: duration.slow, ease: ease.soft, delay: 0.9 });

      // Geometry (px), measured untransformed (offsets ignore transforms) and again on refresh.
      // The window sits on the grid: right edge on the gutter, left edge on the centre line,
      // top just under the controls row, bottom GAP above the name.
      const stage = root.current!.firstElementChild as HTMLElement;
      const identity = q(".hero-identity")[0] as HTMLElement;
      const kicker = q(".hero-kicker")[0] as HTMLElement;
      const frame = q(".hero-frame")[0] as HTMLElement;
      const reelEl = q(".hero-reel")[0] as HTMLElement;
      const tc = q(".hero-timecode")[0] as HTMLElement | undefined;
      const cue = q(".hero-cue")[0] as HTMLElement | undefined;
      if (!stage || !identity || !kicker || !frame || !reelEl) return;
      const GAP = 32;
      const g = { W: 0, H: 0, nameTop: 0, t: 0, r: 0, b: 0, l: 0 };
      const measure = () => {
        g.W = stage.clientWidth;
        g.H = stage.clientHeight;
        g.nameTop = identity.offsetTop + kicker.offsetTop;
        g.r = parseFloat(getComputedStyle(identity).paddingRight) || 32;
        g.l = g.W / 2;
        // identity's top padding is header + 4rem: the frame's label row then shares the
        // controls' row (controls render only once the video exists, so they can't be measured)
        g.t = (parseFloat(getComputedStyle(identity).paddingTop) || 128) - 8;
        // stays at least 22% of the stage tall on short screens
        g.b = Math.min(g.H - g.nameTop + GAP, g.H - g.t - g.H * 0.22);
      };
      measure();
      ScrollTrigger.addEventListener("refreshInit", measure);
      gsap.set(frame, { display: "block" });

      const open = { p: 0 };
      const ease2 = gsap.parseEase("power2.inOut");
      const apply = () => {
        const e = ease2(open.p);
        const k = 1 - e;
        const t = g.t * k, r = g.r * k, b = g.b * k, l = g.l * k;
        reelEl.style.clipPath = `inset(${t}px ${r}px ${b}px ${l}px)`;
        gsap.set(frame, { left: l, top: t, width: g.W - l - r, height: g.H - t - b, autoAlpha: gsap.utils.clamp(0, 1, 1 - (e - 0.45) / 0.4) });
        gsap.set(identity, { y: Math.max(0, g.H - b + GAP - g.nameTop) });
        // the cue has done its job once scrolling starts
        if (cue) gsap.set(cue, { autoAlpha: gsap.utils.clamp(0, 1, 1 - open.p / 0.08) });
      };
      apply();
      ScrollTrigger.addEventListener("refresh", apply);

      // Live timecode in the frame label (25 fps), only while the frame is visible.
      const p2 = (n: number) => String(Math.floor(n)).padStart(2, "0");
      const tick = () => {
        const v = videoRef.current;
        if (!v || !tc || open.p > 0.9) return;
        const s = v.currentTime;
        tc.textContent = `${p2(s / 3600)}:${p2((s / 60) % 60)}:${p2(s % 60)}:${p2((s % 1) * 25)}`;
      };
      gsap.ticker.add(tick);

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
        gsap.ticker.remove(tick);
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

        {/* Monitor frame around the windowed reel (desktop + motion only; positioned by GSAP). */}
        <div aria-hidden="true" className="hero-frame pointer-events-none absolute z-10 hidden">
          <div className="absolute inset-0 outline outline-1 -outline-offset-1 outline-bone/35" />
          {["-top-1 -left-1", "-top-1 -right-1", "-bottom-1 -left-1", "-right-1 -bottom-1"].map((c) => (
            <span key={c} className={`hero-frame-ui absolute size-2 border border-bone/70 bg-carbon ${c}`} />
          ))}
          <div className="hero-frame-ui absolute bottom-full left-0 mb-2.5 flex items-center gap-3">
            <span className="size-1.5 rounded-full bg-signal" />
            <span className="meta text-bone">Showreel</span>
            <span className="hero-timecode meta text-concrete tabular-nums">00:00:00:00</span>
          </div>
          {/* Scroll cue, mirroring the label: bottom-right, just under the window. */}
          <div className="hero-cue absolute top-full right-0 mt-2.5">
            <div className="hero-frame-ui flex items-center gap-3">
              <span className="meta text-bone">Scroll to expand</span>
              <span className="relative block h-3.5 w-px overflow-hidden bg-bone/25">
                <span className="scroll-cue-dot absolute inset-x-0 top-0 block h-1.5 bg-bone" />
              </span>
            </div>
          </div>
        </div>

        <div className="hero-controls absolute right-(--spacing-gutter) bottom-4 z-20 flex gap-2 md:top-[calc(var(--header-h)+1rem)] md:bottom-auto">
          <ShowreelControls video={video} />
          <FullReel media={fullReel.media} length={fullReel.length} loop={video} />
        </div>
      </div>
    </section>
  );
}
