import Link from "next/link";
import Image from "next/image";
import type { Project } from "@/lib/content/types";
import { categoryLabel } from "@/lib/content/types";
import { Meta } from "@/components/type/Meta";
import { ClipReveal } from "@/components/motion/ClipReveal";
import { LazyVideo } from "@/components/media/LazyVideo";
import { AwardFrame } from "@/components/project/AwardFrame";
import { awardLabel } from "@/lib/content/types";

/**
 * Editorial rhythm for featured panels, cycling: full-bleed → left → right.
 * Adding featured projects needs no changes here.
 */
const LAYOUTS = [
  { col: "col-span-full", aspect: "aspect-[4/5] md:aspect-[16/9]", title: "text-display", sizes: "100vw" },
  { col: "col-span-full md:col-span-6 lg:col-span-7", aspect: "aspect-[4/5] md:aspect-[4/3]", title: "text-heading", sizes: "(min-width: 64rem) 58vw, (min-width: 48rem) 75vw, 100vw" },
  { col: "col-span-full md:col-span-6 md:col-start-3 lg:col-span-7 lg:col-start-6", aspect: "aspect-[4/5] md:aspect-[4/3]", title: "text-heading", sizes: "(min-width: 64rem) 58vw, (min-width: 48rem) 75vw, 100vw" },
] as const;

export function FeaturedProjects({ projects }: { projects: Project[] }) {
  if (!projects.length) return null;
  const total = String(projects.length).padStart(2, "0");

  return (
    <section className="wrap" aria-labelledby="featured-heading">
      <div className="mb-10 flex items-baseline justify-between border-t hairline pt-4">
        <Meta as="h2" id="featured-heading" tone="bone">Featured work</Meta>
        <Meta>({total})</Meta>
      </div>

      <div className="grid-editorial gap-y-(--spacing-section)">
        {projects.map((p, i) => {
          const l = LAYOUTS[i % LAYOUTS.length];
          return (
            <article key={p.slug} className={l.col}>
              <Link href={`/projects/${p.slug}`} className="group block">
                <div className="mb-3 flex items-baseline justify-between">
                  <Meta>
                    {String(i + 1).padStart(2, "0")} / {total}
                  </Meta>
                  <Meta>
                    {p.awards?.length ? <span className="mr-3 text-signal">{awardLabel(p.awards[0])}</span> : null}
                    {categoryLabel(p.category)} · {p.year}
                  </Meta>
                </div>

                {/* Named by the visible title and metadata; the media would only repeat it. */}
                <ClipReveal draw className={`relative bg-surface ${l.aspect}`}>
                  <div aria-hidden="true" className="absolute inset-0 transition-transform duration-(--duration-slow) ease-(--ease-out-expo) group-hover:scale-[1.03] group-focus-visible:scale-[1.03]">
                    {p.preview ? (
                      <LazyVideo media={p.preview} className="absolute inset-0" />
                    ) : (
                      <Image src={p.thumbnail.src} alt={p.thumbnail.alt} fill sizes={l.sizes} className="object-cover" />
                    )}
                  </div>
                  <AwardFrame awards={p.awards} />
                </ClipReveal>

                <div className="mt-5 flex flex-col gap-3 md:flex-row md:items-end md:justify-between">
                  <h3 className={`${l.title} display-type text-balance transition-transform duration-(--duration-base) ease-(--ease-out-expo) group-hover:translate-x-3`}>
                    {p.title}
                  </h3>
                  <Meta className="md:mb-2 md:text-right">
                    {p.role.join(" / ")}
                    {p.client ? ` · ${p.client}` : ""}
                  </Meta>
                </div>
              </Link>
            </article>
          );
        })}
      </div>
    </section>
  );
}
