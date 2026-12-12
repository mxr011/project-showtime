"use client";

import Image from "next/image";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import gsap from "gsap";
import { site } from "@/content/site";
import type { ImageMedia, VideoMedia } from "@/lib/content/types";
import { useGsap } from "@/lib/useGsap";
import { REDUCED_MOTION_QUERY, duration, ease, stagger } from "@/lib/motion";
import { Meta } from "@/components/type/Meta";
import { ContactLinks } from "./ContactLinks";

export type IndexProject = {
  slug: string;
  title: string;
  client?: string;
  year: number;
  thumbnail: ImageMedia;
  preview?: VideoMedia;
};

/**
 * Experimental navigation layer: a full-screen index (pages + every project)
 * over the plain header links. Built on <dialog>: focus is contained, Esc closes,
 * the page behind is inert. Hovering/focusing a project plays its loop behind the list.
 * The trigger only renders with JS (`.js` class); without JS the header links remain.
 */
export function SiteIndex({ projects, isActive }: { projects: IndexProject[]; isActive: (href: string) => boolean }) {
  const dialog = useRef<HTMLDialogElement>(null);
  const trigger = useRef<HTMLButtonElement>(null);
  const tl = useRef<gsap.core.Timeline | null>(null);
  const [open, setOpen] = useState(false);
  const [hovered, setHovered] = useState<IndexProject | null>(null);
  const [motionOk, setMotionOk] = useState(false);
  const pathname = usePathname();

  useGsap(dialog, ({ reduced }) => {
    if (reduced) return;
    tl.current = gsap
      .timeline({ paused: true })
      .fromTo(dialog.current, { clipPath: "inset(0% 0% 100% 0%)" }, { clipPath: "inset(0% 0% 0% 0%)", duration: duration.slow, ease: ease.inOut })
      .fromTo("[data-rise]", { yPercent: 150 }, { yPercent: 0, duration: duration.slow, ease: ease.out, stagger: stagger.base }, "-=0.35")
      .fromTo("[data-fade]", { autoAlpha: 0, y: 16 }, { autoAlpha: 1, y: 0, duration: duration.base, ease: ease.soft, stagger: stagger.tight }, "<0.1");
    return () => {
      tl.current = null;
    };
  });

  const show = () => {
    const d = dialog.current;
    if (!d || d.open) return;
    setMotionOk(!window.matchMedia(REDUCED_MOTION_QUERY).matches);
    d.showModal();
    document.documentElement.style.overflow = "hidden";
    setOpen(true);
    tl.current?.eventCallback("onReverseComplete", null).timeScale(1).play(0);
  };

  const hide = () => {
    const d = dialog.current;
    if (!d?.open) return;
    const finish = () => {
      d.close();
      document.documentElement.style.overflow = "";
      setOpen(false);
      setHovered(null);
      trigger.current?.focus({ preventScroll: true });
    };
    if (tl.current) tl.current.eventCallback("onReverseComplete", finish).timeScale(1.8).reverse();
    else finish();
  };

  // Close after navigation (links to the current page close via onClick).
  useEffect(() => {
    const d = dialog.current;
    if (d?.open) {
      tl.current?.pause(0);
      d.close();
      document.documentElement.style.overflow = "";
    }
    return () => {
      document.documentElement.style.overflow = "";
    };
  }, [pathname]);

  const nav = [{ label: "Home", href: "/" }, ...site.nav];

  return (
    <>
      <button
        ref={trigger}
        type="button"
        onClick={show}
        aria-haspopup="dialog"
        aria-expanded={open}
        className="meta link-draw hit-area hit-area hidden text-bone [.js_&]:inline-block"
      >
        <span className="md:hidden">Menu</span>
        <span className="hidden md:inline">
          Index <sup className="text-concrete">{String(projects.length).padStart(2, "0")}</sup>
          <span className="sr-only"> (site menu)</span>
        </span>
      </button>

      <dialog
        ref={dialog}
        aria-label="Site index"
        onCancel={(e) => {
          e.preventDefault();
          hide();
        }}
        className="fixed inset-0 m-0 h-dvh max-h-none w-full max-w-none overflow-y-auto overscroll-contain bg-carbon p-0 text-bone backdrop:bg-carbon/60"
      >
        {/* Background: the hovered project's loop (still under reduced motion). */}
        <div aria-hidden="true" className="pointer-events-none fixed inset-0">
          {hovered && (
            <div key={hovered.slug} className="absolute inset-0 opacity-20">
              <Image src={hovered.thumbnail.src} alt="" fill sizes="100vw" className="object-cover" />
              {motionOk && hovered.preview && (
                <video src={hovered.preview.src} autoPlay muted loop playsInline className="absolute inset-0 h-full w-full object-cover" />
              )}
            </div>
          )}
        </div>

        <div className="relative flex min-h-full flex-col">
          <div className="wrap flex h-(--header-h) shrink-0 items-center justify-between">
            <Meta>{site.name}</Meta>
            <button type="button" onClick={hide} className="meta link-draw hit-area text-bone" autoFocus>
              Close <span aria-hidden>×</span>
            </button>
          </div>

          <div className="wrap grid-editorial flex-1 content-center gap-y-12 py-10">
            <nav aria-label="Index" className="col-span-4 md:col-span-8 lg:col-span-6">
              <ul>
                {nav.map((item) => (
                  <li key={item.href}>
                    <span className="split-mask text-display leading-[1.05]">
                    <Link
                      href={item.href}
                      onClick={hide}
                      aria-current={isActive(item.href) ? "page" : undefined}
                      data-rise
                      className="inline-block text-display display-type leading-[1.05] transition-colors duration-(--duration-fast) hover:text-signal focus-visible:text-signal aria-[current=page]:text-concrete"
                    >
                      {item.label}
                    </Link>
                    </span>
                  </li>
                ))}
              </ul>
            </nav>

            <div className="col-span-4 md:col-span-8 lg:col-span-5 lg:col-start-8 lg:self-end">
              <div data-fade>
                <Meta as="h2" className="mb-4 block">
                  Projects ({String(projects.length).padStart(2, "0")})
                </Meta>
              </div>
              <ul className="border-t hairline" onPointerLeave={() => setHovered(null)}>
                {projects.map((p, i) => (
                  <li key={p.slug} className="border-b hairline" data-fade>
                    <Link
                      href={`/projects/${p.slug}`}
                      onClick={hide}
                      onPointerEnter={() => setHovered(p)}
                      onFocus={() => setHovered(p)}
                      aria-current={isActive(`/projects/${p.slug}`) ? "page" : undefined}
                      className="group grid grid-cols-[2rem_1fr_auto] items-baseline gap-x-3 py-2.5"
                    >
                      <Meta>{String(i + 1).padStart(2, "0")}</Meta>
                      <span className="font-semibold tracking-tight transition-[translate,color] duration-(--duration-base) ease-(--ease-out-expo) group-hover:translate-x-1.5 group-hover:text-signal group-focus-visible:text-signal">
                        {p.title}
                      </span>
                      <Meta className="text-right">{p.client ?? p.year}</Meta>
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          </div>

          <div className="wrap flex shrink-0 flex-wrap items-end justify-between gap-6 pb-8" data-fade>
            {site.contact.email && (
              <a href={`mailto:${site.contact.email}`} className="text-lead link-draw font-medium tracking-tight">
                {site.contact.email}
              </a>
            )}
            <ContactLinks />
          </div>
        </div>
      </dialog>
    </>
  );
}
