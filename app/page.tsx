import type { Metadata } from "next";
import Link from "next/link";
import { site } from "@/content/site";
import { getAllProjects, getFeaturedProjects, categoryLabel } from "@/lib/projects";
import { Heading } from "@/components/type/Heading";
import { Meta } from "@/components/type/Meta";
import { HomeHero } from "@/components/home/HomeHero";
import { FeaturedProjects } from "@/components/home/FeaturedProjects";
import { SplitReveal } from "@/components/motion/SplitReveal";
import { pageMeta } from "@/lib/seo";
import { AmbientField } from "@/components/motion/AmbientField";

export const metadata: Metadata = pageMeta({ path: "/", description: site.description });

/**
 * Homepage: identity → showreel → intro → featured → archive → about → contact.
 * Everything after the hero lives in one "curtain" layer that slides over the
 * pinned reel on desktop (-100svh overlap, see HomeHero), so the reel hands
 * over to the work in one continuous movement.
 */
export default function HomePage() {
  const featured = getFeaturedProjects();
  const archive = getAllProjects();

  return (
    <>
      <HomeHero name={site.name} kicker={site.kicker} reel={site.showreel} startAt={site.showreelStart} />

      <div className="relative z-10 bg-carbon [clip-path:inset(0)] md:-mt-[100svh]">
        {/* The background field again, clipped to this layer: it is opaque so it can cover the reel. */}
        <AmbientField className="-z-10" />
        {/* 3. Introduction */}
        <section className="wrap grid-editorial gap-y-6 pt-(--spacing-section) pb-(--spacing-section)" aria-label="Introduction">
          <Meta className="col-span-4 md:col-span-2 lg:col-span-3">(Intro)</Meta>
          <SplitReveal
            text={site.intro}
            by="words"
            className="col-span-4 text-statement font-medium text-pretty md:col-span-6 lg:col-span-9"
          />
        </section>

        {/* 4. Featured */}
        <FeaturedProjects projects={featured} />

        {/* 5. Selected archive */}
        <section className="wrap mt-(--spacing-section)" aria-labelledby="archive">
          <div className="mb-6 flex items-baseline justify-between">
            <Meta as="h2" id="archive" tone="bone">Selected work</Meta>
            <Link href="/work" className="meta link-draw hit-area">All work →</Link>
          </div>
          <ul className="border-t hairline">
            {archive.map((p, i) => (
              <li key={p.slug} className="border-b hairline">
                <Link href={`/projects/${p.slug}`} className="group grid-editorial items-baseline py-4 md:py-5">
                  <Meta className="col-span-1 md:col-span-1">{String(i + 1).padStart(2, "0")}</Meta>
                  <span className="col-span-3 text-lead font-semibold tracking-tight transition-[translate,color] duration-(--duration-base) ease-(--ease-out-expo) group-hover:translate-x-2 group-hover:text-signal md:col-span-4 lg:col-span-6">
                    {p.title}
                  </span>
                  <Meta className="hidden md:col-span-2 md:block lg:col-span-3">{categoryLabel(p.category)}</Meta>
                  <Meta className="hidden md:col-span-1 md:block md:justify-self-end lg:col-span-2">{p.year}</Meta>
                </Link>
              </li>
            ))}
          </ul>
        </section>

        {/* 6. About intro */}
        <section className="wrap grid-editorial mt-(--spacing-section) gap-y-6" aria-label="About">
          <Meta className="col-span-4 md:col-span-2 lg:col-span-3">(About)</Meta>
          <div className="col-span-4 md:col-span-6 lg:col-span-8">
            <p className="text-lead">{site.about.lead}</p>
            <Link href="/about" className="meta link-draw hit-area mt-6 inline-block">More about →</Link>
          </div>
        </section>

        {/* 7. Contact */}
        <section className="wrap mt-(--spacing-section)" aria-labelledby="contact-cta">
          <Meta className="mb-6 block">(Contact)</Meta>
          <Heading id="contact-cta" size="display">
            <Link href="/contact" className="transition-colors duration-(--duration-base) hover:text-signal">
              Let&rsquo;s talk →
            </Link>
          </Heading>
        </section>
      </div>
    </>
  );
}
