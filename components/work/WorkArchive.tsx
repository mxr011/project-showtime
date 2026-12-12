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
export function WorkArchive({ projects }: { projects: Project[] }) {
  const [category, setCategory] = useState<FilterValue>("all");
  const [view, setView] = useState<View>("grid");
  const [hovered, setHovered] = useState<string | null>(null);
  const listRef = useRef<HTMLDivElement>(null);

  // Read the initial filter from the URL once (keeps the page fully static).
  useEffect(() => {
    const q = new URLSearchParams(window.location.search).get("category");
    // eslint-disable-next-line react-hooks/set-state-in-effect -- syncing from an external source (the URL) on mount
    if (isCategory(q)) setCategory(q);
  }, []);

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
              <li key={p.slug} data-item>
                <ProjectCard project={p} index={i} priority={i < 3} />
              </li>
            ))}
          </ul>
        ) : (
          <div className="grid-editorial">
            <ul className="col-span-4 border-t hairline md:col-span-8 lg:col-span-8" onPointerLeave={() => setHovered(null)}>
              {visible.map((p, i) => (
                <li key={p.slug} data-item className="border-b hairline">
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
