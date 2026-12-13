import type { Metadata } from "next";
import { pageMeta } from "@/lib/seo";
import Link from "next/link";
import Image from "next/image";
import { site } from "@/content/site";
import { getAllProjects, getFeaturedProjects } from "@/lib/projects";
import { Meta } from "@/components/type/Meta";
import { SplitReveal } from "@/components/motion/SplitReveal";
import { ClipReveal } from "@/components/motion/ClipReveal";
import { Reveal } from "@/components/motion/Reveal";

export const metadata: Metadata = pageMeta({ path: "/about", title: "About", description: site.about.lead });

/** Unique values in first-seen order. */
const unique = (xs: string[]) => [...new Set(xs)];

/**
 * About: statement → portrait + bio → clients/agencies/disciplines → featured strip.
 * Clients and agencies are derived from the project files, so they never drift from the work.
 */
export default function AboutPage() {
  const projects = getAllProjects();
  const clients = unique(projects.flatMap((p) => (p.client ? p.client.split(" × ") : [])));
  const agencies = unique(projects.flatMap((p) => p.credits?.filter((c) => c.role === "Agency").map((c) => c.name) ?? []));
  const featured = getFeaturedProjects();
  const lists: [string, string[]][] = [
    ["Disciplines", [...site.about.services]],
    ["Selected clients", clients],
    ["Agencies", agencies],
  ];

  return (
    <div className="pt-[calc(var(--header-h)+4rem)]">
      <section className="wrap">
        <Meta className="mb-8 block">About</Meta>
        <SplitReveal text={site.about.lead} by="words" as="h1" trigger="load" className="max-w-[26ch] text-heading display-type text-balance" />
      </section>

      <section className="wrap grid-editorial items-start gap-y-12 py-(--spacing-section)">
        {/* Portrait in the left columns, drawn in like a frame dragged out in a design tool. */}
        <ClipReveal draw className="col-span-3 md:col-span-3 lg:col-span-3">
          <div className="relative aspect-[2/3] overflow-hidden bg-surface">
            <Image
              src={site.about.portrait.src}
              alt={site.about.portrait.alt}
              fill
              sizes="(min-width: 64rem) 25vw, (min-width: 48rem) 37vw, 75vw"
              className="object-cover"
            />
          </div>
        </ClipReveal>
        <Reveal className="col-span-4 space-y-6 md:col-span-5 lg:col-span-6 lg:col-start-5">
          {site.about.body.map((p, i) => (
            <p key={i} data-reveal className="text-lead text-pretty text-bone/85">
              {p}
            </p>
          ))}
        </Reveal>
      </section>

      <section className="wrap grid-editorial gap-y-10 border-t hairline pt-8" aria-label="Disciplines, clients and agencies">
        {lists.map(([label, items]) =>
          items.length ? (
            <Reveal key={label} className="col-span-4 md:col-span-4 lg:col-span-4">
              <Meta as="h2" className="mb-4 block">
                {label}
              </Meta>
              <ul>
                {items.map((x) => (
                  <li key={x} data-reveal className="border-b hairline py-2 text-lead font-semibold tracking-tight">
                    {x}
                  </li>
                ))}
              </ul>
            </Reveal>
          ) : null,
        )}
      </section>

      {featured.length > 0 && (
        <section className="wrap mt-(--spacing-section)" aria-labelledby="about-work">
          <div className="mb-6 flex items-baseline justify-between">
            <Meta as="h2" id="about-work">
              Selected work
            </Meta>
            <Link href="/work" className="meta link-draw hit-area text-bone">
              All work →
            </Link>
          </div>
          <ul className="grid grid-cols-2 gap-(--spacing-gutter) lg:grid-cols-4">
            {featured.map((p) => (
              <li key={p.slug}>
                <Link href={`/projects/${p.slug}`} className="group block">
                  <ClipReveal>
                    <div className="relative aspect-video overflow-hidden bg-surface">
                      <Image
                        src={p.thumbnail.src}
                        alt={p.thumbnail.alt}
                        fill
                        sizes="(min-width: 64rem) 25vw, 50vw"
                        className="object-cover transition-transform duration-(--duration-slow) ease-(--ease-out-expo) group-hover:scale-[1.04]"
                      />
                    </div>
                  </ClipReveal>
                  <span className="mt-3 block font-semibold tracking-tight transition-colors group-hover:text-signal">{p.title}</span>
                  <Meta className="block">{p.client}</Meta>
                </Link>
              </li>
            ))}
          </ul>
        </section>
      )}
    </div>
  );
}
