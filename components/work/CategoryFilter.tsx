"use client";

import type { CategorySlug } from "@/lib/content/types";

export type FilterValue = "all" | CategorySlug;

/**
 * Category filter: a radio-style group of toggle buttons.
 * Categories without projects stay visible (the taxonomy is part of the identity)
 * but are disabled and marked as empty.
 */
export function CategoryFilter({
  options,
  value,
  onChange,
}: {
  options: { slug: FilterValue; label: string; count: number }[];
  value: FilterValue;
  onChange: (v: FilterValue) => void;
}) {
  return (
    <div role="group" aria-label="Filter by category" className="flex flex-wrap gap-x-2 gap-y-2">
      {options.map((o) => {
        const active = o.slug === value;
        const empty = o.count === 0;
        return (
          <button
            key={o.slug}
            type="button"
            onClick={() => onChange(o.slug)}
            disabled={empty}
            aria-pressed={active}
            className={`meta flex items-baseline gap-2 border px-3 py-2 transition-colors duration-(--duration-fast) ${
              active
                ? "border-bone bg-bone text-carbon"
                : empty
                  ? "cursor-not-allowed border-line text-concrete/50"
                  : "border-line-strong text-bone hover:border-bone"
            }`}
          >
            {o.label}
            <sup className={active ? "text-carbon/60" : "text-concrete"}>{String(o.count).padStart(2, "0")}</sup>
            {empty && <span className="sr-only">(no projects yet)</span>}
          </button>
        );
      })}
    </div>
  );
}
