import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { getAllProjects, getProject, getAdjacentProjects, categoryLabel } from "@/lib/projects";
import { Heading } from "@/components/type/Heading";
import { Meta } from "@/components/type/Meta";
import { Media } from "@/components/media/Media";

/** Every project page is generated at build time from content/projects/*.json. */
export const dynamicParams = false;

export function generateStaticParams() {
  return getAllProjects().map((p) => ({ slug: p.slug }));
}

export async function generateMetadata(props: PageProps<"/projects/[slug]">): Promise<Metadata> {
  const { slug } = await props.params;
  const p = getProject(slug);
  if (!p) return {};
  return {
    title: p.title,
    description: p.summary,
    openGraph: { title: p.title, description: p.summary, images: p.thumbnail.src.endsWith(".svg") ? [] : [p.thumbnail.src] },
  };
}

/**
 * Project template. Optional sections (client, credits, gallery, links) render only when present.
 * PHASE 1: structure + data wiring. Phase 3 adds the gallery component and reveal choreography.
 */
export default async function ProjectPage(props: PageProps<"/projects/[slug]">) {
  const { slug } = await props.params;
  const project = getProject(slug);
  if (!project) notFound();
  const { prev, next } = getAdjacentProjects(slug);

  const facts: [string, string][] = [
    ["Category", categoryLabel(project.category)],
    ["Year", String(project.year)],
    ["Role", project.role.join(", ")],
    ...(project.client ? ([["Client", project.client]] as [string, string][]) : []),
  ];

  return (
    <article>
      <header className="wrap pt-[calc(var(--header-h)+4rem)] pb-10">
        <Meta className="mb-6 block">
          {categoryLabel(project.category)} · {project.year}
        </Meta>
        <Heading as="h1" size="display">{project.title}</Heading>
      </header>

      <div className="wrap">
        <Media media={project.hero} priority sizes="(min-width: 120rem) 120rem, 100vw" />
      </div>

      <section className="wrap grid-editorial gap-y-10 py-(--spacing-section)">
        <dl className="col-span-4 grid grid-cols-2 gap-x-(--spacing-gutter) gap-y-6 self-start md:col-span-3 lg:col-span-4">
          {facts.map(([k, v]) => (
            <div key={k} className="col-span-2 sm:col-span-1 md:col-span-2">
              <Meta as="dt">{k}</Meta>
              <dd className="mt-1">{v}</dd>
            </div>
          ))}
        </dl>
        <div className="col-span-4 space-y-6 md:col-span-5 lg:col-span-7 lg:col-start-6">
          <p className="text-lead">{project.summary}</p>
          {project.description.map((para, i) => (
            <p key={i} className="max-w-[65ch] text-bone/80">{para}</p>
          ))}
          {project.links?.length ? (
            <ul className="flex flex-wrap gap-6 pt-4">
              {project.links.map((l) => (
                <li key={l.url}>
                  <a href={l.url} target="_blank" rel="noopener noreferrer" className="meta link-draw">{l.label} ↗</a>
                </li>
              ))}
            </ul>
          ) : null}
        </div>
      </section>

      {project.gallery?.length ? (
        <section className="wrap grid gap-(--spacing-gutter) md:grid-cols-2" aria-label="Gallery">
          {project.gallery.map((m, i) => (
            <figure key={i} className={m.width / m.height > 1.2 ? "md:col-span-2" : ""}>
              <Media media={m} sizes={m.width / m.height > 1.2 ? "100vw" : "(min-width: 48rem) 50vw, 100vw"} />
              {m.caption && <Meta as="figcaption" className="mt-3 block">{m.caption}</Meta>}
            </figure>
          ))}
        </section>
      ) : null}

      {project.credits?.length ? (
        <section className="wrap grid-editorial mt-(--spacing-section)" aria-labelledby="credits">
          <Meta as="h2" id="credits" className="col-span-4 md:col-span-3 lg:col-span-4">Credits</Meta>
          <dl className="col-span-4 mt-6 grid grid-cols-2 gap-y-3 md:col-span-5 md:mt-0 lg:col-span-7 lg:col-start-6">
            {project.credits.map((c, i) => (
              <div key={i} className="contents">
                <Meta as="dt">{c.role}</Meta>
                <dd>{c.url ? <a href={c.url} className="link-draw" target="_blank" rel="noopener noreferrer">{c.name}</a> : c.name}</dd>
              </div>
            ))}
          </dl>
        </section>
      ) : null}

      {next && prev && next.slug !== project.slug ? (
        <nav className="wrap mt-(--spacing-section) flex justify-between border-t hairline pt-8" aria-label="More projects">
          <Link href={`/projects/${prev.slug}`} className="group">
            <Meta className="block">← Previous</Meta>
            <span className="text-lead font-semibold tracking-tight">{prev.title}</span>
          </Link>
          <Link href={`/projects/${next.slug}`} className="group text-right">
            <Meta className="block">Next →</Meta>
            <span className="text-lead font-semibold tracking-tight">{next.title}</span>
          </Link>
        </nav>
      ) : null}
    </article>
  );
}
