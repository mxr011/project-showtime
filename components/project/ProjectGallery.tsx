import type { Media as MediaT } from "@/lib/content/types";
import { Media } from "@/components/media/Media";
import { Meta } from "@/components/type/Meta";
import { ClipReveal } from "@/components/motion/ClipReveal";

const ratio = (m: MediaT) => m.width / m.height;
const isWide = (m: MediaT) => ratio(m) >= 1.3;

/**
 * Editorial gallery that lays itself out from aspect ratios:
 * – landscape items take a full row
 * – consecutive portrait/square items share balanced rows (max 4); on md+ each item’s
 *   flex-grow is its aspect ratio, so the row is justified to one height
 * Adding media never needs layout code.
 */
export function ProjectGallery({ items }: { items: MediaT[] }) {
  // Group consecutive non-wide items, then split each group into balanced rows
  // (max 4 per row: 4 portraits → one row, 5 → 3 + 2, never a lone orphan when avoidable).
  const rows: MediaT[][] = [];
  let run: MediaT[] = [];
  const flush = () => {
    if (!run.length) return;
    const count = Math.ceil(run.length / 4);
    const per = Math.ceil(run.length / count);
    for (let i = 0; i < run.length; i += per) rows.push(run.slice(i, i + per));
    run = [];
  };
  for (const m of items) {
    if (isWide(m)) {
      flush();
      rows.push([m]);
    } else run.push(m);
  }
  flush();

  return (
    <section className="wrap flex flex-col gap-(--spacing-gutter)" aria-label="Gallery">
      {rows.map((row, ri) => (
        <div key={ri} className={row.length > 1 ? "grid grid-cols-2 gap-(--spacing-gutter) md:flex" : ""}>
          {row.map((m, i) => {
            const share = row.length > 1 ? `${ratio(m)} 1 0%` : undefined;
            const sizes = row.length > 1 ? `(min-width: 48rem) ${Math.round(100 / row.length)}vw, 50vw` : "100vw";
            const lone = row.length === 1 && !isWide(m);
            return (
              <figure key={i} style={{ flex: share }} className={`min-w-0 ${lone ? "mx-auto w-full max-w-md" : ""} ${row.length % 2 === 1 && i === row.length - 1 && row.length > 1 ? "col-span-2 w-[calc(50%-var(--spacing-gutter)/2)] justify-self-center md:w-auto" : ""}`}>
                <ClipReveal draw>
                  <Media media={m} sizes={sizes} />
                </ClipReveal>
                {m.caption && <Meta as="figcaption" className="mt-3 block">{m.caption}</Meta>}
              </figure>
            );
          })}
        </div>
      ))}
    </section>
  );
}
