"use client";

import Link from "next/link";
import Image from "next/image";
import { useEffect, useMemo, useRef, useState } from "react";
import gsap from "gsap";
import { CATEGORIES, categoryLabel, type CategorySlug, type Project } from "@/lib/content/types";
import { useGsap } from "@/lib/useGsap";
import { duration, ease, stagger } from "@/lib/motion";
import { Meta } from "@/components/type/Meta";
import { ProjectCard } from "@/components/project/ProjectCard";
import { CategoryFilter, type FilterValue } from "./CategoryFilter";

type View = "grid" | "index";

const isCategory = (v: string | null): v is CategorySlug => CATEGORIES.some((c) => c.slug === v);

/**
 * /work archive: category filter (synced to ?category=), grid and index views.
 * The full list is server-rendered; filtering is client-side over static data.
 */
/**
 * Pre-paint filter for ?category= (keeps the page static without a layout shift):
 * this inline script marks <html> before the list paints, and the CSS below hides other
 * categories at once. React then applies the same filter and the mark is removed, so it
 * never interferes with later filter changes. Without JS the full list shows.
 */
const PREPAINT_FILTER = `(function(){try{var q=new URLSearchParams(location.search).get("category");if(q&&/^[a-z-]+$/.test(q))document.documentElement.setAttribute("data-work-filter",q)}catch(e){}})()`;
const PREPAINT_CSS = CATEGORIES.map(
  (c) => `html[data-work-filter="${c.slug}"] [data-card-category]:not([data-card-category="${c.slug}"]){display:none}`,
).join("");

export function WorkArchive({ projects }: { projects: Project[] }) {
  const [category, setCategory] = useState<FilterValue>("all");
  const [view, setView] = useState<View>("grid");
  const [hovered, setHovered] = useState<string | null>(null);
  const listRef = useRef<HTMLDivElement>(null);
  const pendingFilter = useRef<FilterValue | null>(null);

  // Read the initial filter from the URL once (keeps the page fully static).
  useEffect(() => {
    const q = new URLSearchParams(window.location.search).get("category");
    if (isCategory(q)) {
      pendingFilter.current = q;
      // eslint-disable-next-line react-hooks/set-state-in-effect -- syncing from an external source (the URL) on mount
      setCategory(q);
    } else document.documentElement.removeAttribute("data-work-filter");
  }, []);

  // Once React renders the filtered list, hand control back from the pre-paint CSS.
  useEffect(() => {
    if (pendingFilter.current && category === pendingFilter.current) {
      pendingFilter.current = null;
      document.documentElement.removeAttribute("data-work-filter");
    }
  }, [category]);

  const select = (v: FilterValue) => {
    setCategory(v);
    const url = new URL(window.location.href);
    if (v === "all") url.searchParams.delete("category");
    else url.searchParams.set("category", v);
    window.history.replaceState(null, "", url);
  };

  const options = useMemo(
    () => [
      { slug: "all" as FilterValue, label: "All", count: projects.length },
      ...CATEGORIES.map((c) => ({ slug: c.slug as FilterValue, label: c.label, count: projects.filter((p) => p.category === c.slug).length })),
    ],
    [projects],
  );

  const visible = category === "all" ? projects : projects.filter((p) => p.category === category);
  const preview = projects.find((p) => p.slug === hovered) ?? visible[0];

  // Re-entry choreography whenever the filter or view changes.
  useGsap(
    listRef,
    ({ reduced }) => {
      if (reduced) return;
      gsap.fromTo(
        listRef.current!.querySelectorAll("[data-item]"),
        { y: 28, autoAlpha: 0 },
        { y: 0, autoAlpha: 1, duration: duration.slow, ease: ease.out, stagger: stagger.tight, clearProps: "transform,opacity,visibility" },
      );
    },
    [category, view],
  );

  return (
    <>
      <script dangerouslySetInnerHTML={{ __html: PREPAINT_FILTER }} />
      <style dangerouslySetInnerHTML={{ __html: PREPAINT_CSS }} />
      <div className="mt-10 flex flex-col gap-6 border-t hairline pt-6 md:flex-row md:items-start md:justify-between">
        <CategoryFilter options={options} value={category} onChange={select} />
        <div role="group" aria-label="Layout" className="flex gap-4">
          {(["grid", "index"] as View[]).map((v) => (
            <button
              key={v}
              type="button"
              onClick={() => setView(v)}
              aria-pressed={view === v}
              className={`meta py-2 transition-colors ${view === v ? "text-bone underline underline-offset-4" : "text-concrete hover:text-bone"}`}
            >
              {v === "grid" ? "Grid" : "Index"}
            </button>
          ))}
        </div>
      </div>

      <p className="sr-only" aria-live="polite">
        {visible.length} {visible.length === 1 ? "project" : "projects"}
        {category !== "all" ? ` in ${categoryLabel(category)}` : ""}
      </p>

      <div ref={listRef} className="mt-12">
        {view === "grid" ? (
          <ul className="grid gap-x-(--spacing-gutter) gap-y-16 md:grid-cols-2 lg:grid-cols-3">
            {visible.map((p, i) => (
              <li key={p.slug} data-item data-card-category={p.category}>
                <ProjectCard project={p} index={i} priority={i < 3} />
              </li>
            ))}
          </ul>
        ) : (
          <div className="grid-editorial">
            <ul className="col-span-4 border-t hairline md:col-span-8 lg:col-span-8" onPointerLeave={() => setHovered(null)}>
              {visible.map((p, i) => (
                <li key={p.slug} data-item data-card-category={p.category} className="border-b hairline">
                  <Link
                    href={`/projects/${p.slug}`}
                    onPointerEnter={() => setHovered(p.slug)}
                    onFocus={() => setHovered(p.slug)}
                    className="group grid grid-cols-[2.5rem_1fr_auto] items-baseline gap-x-4 py-4 md:grid-cols-[3rem_1fr_10rem_9rem_3rem] md:py-5"
                  >
                    <Meta>{String(i + 1).padStart(2, "0")}</Meta>
                    <span className="text-lead font-semibold tracking-tight transition-[translate,color] duration-(--duration-base) ease-(--ease-out-expo) group-hover:translate-x-2 group-hover:text-signal group-focus-visible:text-signal">
                      {p.title}
                    </span>
                    <Meta className="hidden md:block">{p.client ?? "—"}</Meta>
                    <Meta className="hidden md:block">{categoryLabel(p.category)}</Meta>
                    <Meta className="justify-self-end">{p.year}</Meta>
                  </Link>
                </li>
              ))}
            </ul>
            {/* Fixed preview panel (desktop): shows the hovered/focused row. */}
            <aside aria-hidden="true" className="hidden lg:col-span-4 lg:block">
              {preview && (
                <div className="sticky top-[calc(var(--header-h)+2rem)]">
                  <div className="relative overflow-hidden bg-surface" style={{ aspectRatio: `${preview.thumbnail.width} / ${preview.thumbnail.height}` }}>
                    <Image key={preview.slug} src={preview.thumbnail.src} alt="" fill sizes="33vw" className="object-cover" />
                  </div>
                  <Meta className="mt-3 block">{preview.summary}</Meta>
                </div>
              )}
            </aside>
          </div>
        )}
        {visible.length === 0 && <p className="text-concrete">Nothing in this category yet.</p>}
      </div>
    </>
  );
}
