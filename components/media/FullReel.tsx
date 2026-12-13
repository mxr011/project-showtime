"use client";

import { useRef } from "react";
import gsap from "gsap";
import type { VideoMedia } from "@/lib/content/types";
import { useGsap } from "@/lib/useGsap";
import { duration, ease } from "@/lib/motion";
import { ReelButton } from "./ShowreelPlayer";

const MOBILE_QUERY = "(max-width: 47.99rem)";

/**
 * "Full reel" button + full-screen player for the long cut with sound.
 * Built on <dialog> (focus contained, Esc closes, page behind inert, focus returns to
 * the button). Nothing is fetched until it opens: source and poster attach on open,
 * the phone encode on small screens. While open the hero loop pauses; it resumes on
 * close if it was playing. JS-only button: without JS the hero loop stays as it is.
 */
export function FullReel({
  media,
  length,
  loop,
}: {
  media: VideoMedia;
  length: string;
  /** the hero's ambient loop, paused while the full reel plays */
  loop: HTMLVideoElement | null;
}) {
  const dialog = useRef<HTMLDialogElement>(null);
  const film = useRef<HTMLVideoElement>(null);
  const tl = useRef<gsap.core.Timeline | null>(null);
  const resumeLoop = useRef(false);

  useGsap(dialog, ({ reduced }) => {
    if (reduced) return;
    tl.current = gsap
      .timeline({ paused: true })
      .fromTo(dialog.current, { clipPath: "inset(100% 0% 0% 0%)" }, { clipPath: "inset(0% 0% 0% 0%)", duration: duration.slow, ease: ease.inOut })
      .fromTo("[data-fade]", { autoAlpha: 0 }, { autoAlpha: 1, duration: duration.base, ease: ease.soft }, "-=0.3");
    return () => {
      tl.current = null;
    };
  });

  const show = () => {
    const d = dialog.current;
    const v = film.current;
    if (!d || !v || d.open) return;
    resumeLoop.current = !!loop && !loop.paused;
    loop?.pause();
    if (!v.getAttribute("src")) {
      v.poster = media.poster;
      v.src = media.mobileSrc && window.matchMedia(MOBILE_QUERY).matches ? media.mobileSrc : media.src;
    }
    d.showModal();
    document.documentElement.style.overflow = "hidden";
    tl.current?.eventCallback("onReverseComplete", null).timeScale(1).play(0);
    // Opened by a click, so playback with sound is allowed.
    v.play().catch(() => {});
  };

  const hide = () => {
    const d = dialog.current;
    if (!d?.open) return;
    film.current?.pause();
    if (tl.current) tl.current.eventCallback("onReverseComplete", () => d.close()).timeScale(1.8).reverse();
    else d.close();
  };

  // Runs however the dialog closes.
  const onClose = () => {
    film.current?.pause();
    document.documentElement.style.overflow = "";
    if (resumeLoop.current) loop?.play().catch(() => {});
  };

  return (
    <>
      <ReelButton onClick={show} className="hidden [.js_&]:flex">
        <svg aria-hidden="true" viewBox="0 0 8 10" className="h-2.5 w-2 fill-current">
          <path d="M0 0l8 5-8 5z" />
        </svg>
        <span className="whitespace-nowrap">
          Full reel <span className="tabular-nums opacity-60">{length}</span>
          <span className="sr-only">, with sound</span>
        </span>
      </ReelButton>

      <dialog
        ref={dialog}
        aria-label="Full showreel"
        onCancel={(e) => {
          e.preventDefault();
          hide();
        }}
        onClose={onClose}
        className="fixed inset-0 m-0 h-dvh max-h-none w-full max-w-none overflow-hidden bg-carbon p-0 text-bone backdrop:bg-carbon"
      >
        <div className="wrap flex h-full flex-col py-5 md:py-8">
          <div data-fade className="flex items-center justify-between gap-4">
            <p className="flex items-center gap-3">
              <span aria-hidden="true" className="size-1.5 rounded-full bg-signal" />
              <span className="meta text-bone">Showreel</span>
              <span className="meta text-concrete tabular-nums">{length}</span>
            </p>
            <button type="button" onClick={hide} className="meta link-draw hit-area text-bone">
              Close
            </button>
          </div>
          <div className="flex min-h-0 flex-1 items-center justify-center pt-5 md:pt-8">
            <video
              ref={film}
              className="block bg-surface"
              style={{ width: "min(100%, calc((100dvh - 8rem) * 16 / 9))", aspectRatio: `${media.width} / ${media.height}` }}
              width={media.width}
              height={media.height}
              controls
              playsInline
              preload="none"
              aria-label={media.alt}
            />
          </div>
        </div>
      </dialog>
    </>
  );
}
