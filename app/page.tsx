import Link from "next/link";
import { site } from "@/content/site";
import { getAllProjects, getFeaturedProjects, categoryLabel } from "@/lib/projects";
import { Heading } from "@/components/type/Heading";
import { Meta } from "@/components/type/Meta";
import { Media } from "@/components/media/Media";
import { ProjectCard } from "@/components/project/ProjectCard";
import { Reveal } from "@/components/motion/Reveal";

/**
 * Homepage: PHASE 1 SKELETON.
 * Section order is final (identity → showreel → intro → featured → archive → about → contact);
 * the cinematic treatment of each section is Phase 2.
 */
export default function HomePage() {
  const featured = getFeaturedProjects();
  const archive = getAllProjects();

  return (
    <>
      {/* 1. Identity */}
      <section className="wrap flex min-h-[60svh] flex-col justify-end pt-(--header-h) pb-10" aria-labelledby="identity">
        <Meta className="mb-6">Portfolio · Motion Design</Meta>
        <Heading as="h1" size="mega" id="identity">
          {site.name}
        </Heading>
      </section>

      {/* 2. Showreel (Phase 2: ShowreelPlayer with sound control + continuous transition) */}
      <section aria-label="Showreel" className="relative">
        <Media media={site.showreel} priority sizes="100vw" />
      </section>

      {/* 3. Introduction */}
      <section className="wrap grid-editorial py-(--spacing-section)">
        <Meta className="col-span-4 md:col-span-2 lg:col-span-3">(Intro)</Meta>
        <p className="col-span-4 mt-4 text-lead md:col-span-6 md:mt-0 lg:col-span-8">{site.intro}</p>
      </section>

      {/* 4. Featured */}
      <section className="wrap" aria-labelledby="featured">
        <Meta as="h2" id="featured" className="mb-8 block">Featured</Meta>
        <Reveal className="grid gap-x-(--spacing-gutter) gap-y-16 md:grid-cols-2">
          {featured.map((p, i) => (
            <div key={p.slug} data-reveal>
              <ProjectCard project={p} index={i} sizes="(min-width: 48rem) 50vw, 100vw" />
            </div>
          ))}
        </Reveal>
      </section>

      {/* 5. Selected archive */}
      <section className="wrap mt-(--spacing-section)" aria-labelledby="archive">
        <div className="mb-8 flex items-baseline justify-between">
          <Meta as="h2" id="archive">Selected work</Meta>
          <Link href="/work" className="meta link-draw">All work →</Link>
        </div>
        <ul className="border-t hairline">
          {archive.map((p) => (
            <li key={p.slug} className="border-b hairline">
              <Link href={`/projects/${p.slug}`} className="group grid-editorial items-baseline py-4">
                <span className="col-span-3 text-lead font-semibold tracking-tight md:col-span-4 lg:col-span-6">{p.title}</span>
                <Meta className="col-span-1 justify-self-end md:col-span-2 md:justify-self-start lg:col-span-3">{categoryLabel(p.category)}</Meta>
                <Meta className="hidden md:col-span-2 md:block md:justify-self-end lg:col-span-3">{p.year}</Meta>
              </Link>
            </li>
          ))}
        </ul>
      </section>

      {/* 6. About intro */}
      <section className="wrap grid-editorial mt-(--spacing-section)">
        <Meta className="col-span-4 md:col-span-2 lg:col-span-3">(About)</Meta>
        <div className="col-span-4 mt-4 md:col-span-6 md:mt-0 lg:col-span-8">
          <p className="text-lead">{site.about.lead}</p>
          <Link href="/about" className="meta link-draw mt-6 inline-block">More about →</Link>
        </div>
      </section>

      {/* 7. Contact */}
      <section className="wrap mt-(--spacing-section)" aria-labelledby="contact-cta">
        <Meta className="mb-6 block">(Contact)</Meta>
        <Heading id="contact-cta" size="display">
          <Link href="/contact" className="transition-colors duration-(--duration-base) hover:text-signal">
            Let&rsquo;s talk
          </Link>
        </Heading>
      </section>
    </>
  );
}
