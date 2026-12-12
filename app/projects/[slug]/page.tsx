import type { Metadata } from "next";
import { pageMeta } from "@/lib/seo";
import { notFound } from "next/navigation";
import { getAllProjects, getProject, getAdjacentProjects, categoryLabel } from "@/lib/projects";
import { Meta } from "@/components/type/Meta";
import { Media } from "@/components/media/Media";
import { SplitReveal } from "@/components/motion/SplitReveal";
import { ClipReveal } from "@/components/motion/ClipReveal";
import { BuildInspector } from "@/components/project/BuildInspector";
import { AwardFrame } from "@/components/project/AwardFrame";
import { ProjectGallery } from "@/components/project/ProjectGallery";
import { NextProject } from "@/components/project/NextProject";

/** Every project page is generated at build time from content/projects/*.json. */
export const dynamicParams = false;

export function generateStaticParams() {
  return getAllProjects().map((p) => ({ slug: p.slug }));
}

export async function generateMetadata(props: PageProps<"/projects/[slug]">): Promise<Metadata> {
  const { slug } = await props.params;
  const p = getProject(slug);
  if (!p) return {};
  const images = p.thumbnail.src.endsWith(".svg") ? undefined : [{ url: p.thumbnail.src, width: p.thumbnail.width, height: p.thumbnail.height, alt: p.thumbnail.alt }];
  return pageMeta({ path: `/projects/${p.slug}`, title: p.client ? `${p.title} — ${p.client}` : p.title, description: p.summary, images });
}

/**
 * Project template. Optional sections (client, credits, gallery, links) render only when present.
 * Choreography: title rises on load → hero wipes in → body and gallery reveal on scroll.
 */
export default async function ProjectPage(props: PageProps<"/projects/[slug]">) {
  const { slug } = await props.params;
  const project = getProject(slug);
  if (!project) notFound();
  const { next } = getAdjacentProjects(slug);
  const hero = project.hero;
  const heroIsPortrait = hero.width / hero.height < 1;

  // An "Agency" credit is promoted to the facts list; the rest stay under Credits.
  const agency = project.credits?.find((c) => c.role === "Agency");
  const credits = project.credits?.filter((c) => c !== agency) ?? [];
  const facts: [string, string][] = [
    ...(project.client ? ([["Client", project.client]] as [string, string][]) : []),
    ...(agency ? ([["Agency", agency.name]] as [string, string][]) : []),
    ["Category", categoryLabel(project.category)],
    ["Year", String(project.year)],
    ["Role", project.role.join(", ")],
  ];

  return (
    <article>
      <header className="wrap pt-[calc(var(--header-h)+4rem)] pb-10 md:pb-14">
        <Meta className="mb-6 block">
          {project.client ? `${project.client} · ` : ""}
          {categoryLabel(project.category)} · {project.year}
        </Meta>
        <SplitReveal text={project.title} by="words" as="h1" trigger="load" className="text-heading display-type text-balance sm:text-display" />
      </header>

      <div className="wrap">
        {hero.type === "embed" ? (
          <ClipReveal draw className={heroIsPortrait ? "mx-auto max-w-md" : ""}>
            <Media media={hero} priority sizes={heroIsPortrait ? "28rem" : "(min-width: 120rem) 120rem, 100vw"} />
            <AwardFrame awards={project.awards} />
          </ClipReveal>
        ) : (
          <BuildInspector className={heroIsPortrait ? "mx-auto max-w-md" : ""}>
            <ClipReveal draw>
              <Media media={hero} priority sizes={heroIsPortrait ? "28rem" : "(min-width: 120rem) 120rem, 100vw"} />
              <AwardFrame awards={project.awards} />
            </ClipReveal>
          </BuildInspector>
        )}
      </div>

      <section className="wrap grid-editorial gap-y-10 py-(--spacing-section)">
        <dl className="col-span-4 grid grid-cols-2 gap-x-(--spacing-gutter) gap-y-6 self-start md:col-span-3 lg:col-span-4">
          {facts.map(([k, v]) => (
            <div key={k} className="col-span-2 sm:col-span-1 md:col-span-2">
              <Meta as="dt">{k}</Meta>
              <dd className="mt-1">{v}</dd>
            </div>
          ))}
          {project.awards?.length ? (
            <div className="col-span-2">
              <Meta as="dt" tone="signal">Recognition</Meta>
              <dd className="mt-1">
                <ul className="space-y-1">
                  {project.awards.map((a) => (
                    <li key={a.show + a.result}>
                      {a.result}, {a.show} {a.year}
                      {a.category ? <span className="text-concrete"> · {a.category}</span> : null}
                    </li>
                  ))}
                </ul>
              </dd>
            </div>
          ) : null}
        </dl>
        <div className="col-span-4 space-y-6 md:col-span-5 lg:col-span-7 lg:col-start-6">
          <SplitReveal text={project.summary} by="words" className="text-statement font-medium text-pretty" />
          {project.description.map((para, i) => (
            <p key={i} className="max-w-[65ch] text-bone/80">
              {para}
            </p>
          ))}
          {project.links?.length ? (
            <ul className="flex flex-wrap gap-6 pt-4">
              {project.links.map((l) => (
                <li key={l.url}>
                  <a href={l.url} target="_blank" rel="noopener noreferrer" className="meta link-draw hit-area">
                    {l.label} ↗<span className="sr-only"> (opens in a new tab)</span>
                  </a>
                </li>
              ))}
            </ul>
          ) : null}
        </div>
      </section>

      {project.gallery?.length ? <ProjectGallery items={project.gallery} /> : null}

      {credits.length ? (
        <section className="wrap grid-editorial mt-(--spacing-section)" aria-labelledby="credits">
          <Meta as="h2" id="credits" className="col-span-4 md:col-span-3 lg:col-span-4">
            Credits
          </Meta>
          <dl className="col-span-4 mt-6 grid grid-cols-2 gap-y-3 md:col-span-5 md:mt-0 lg:col-span-7 lg:col-start-6">
            {credits.map((c, i) => (
              <div key={i} className="contents">
                <Meta as="dt">{c.role}</Meta>
                <dd>
                  {c.url ? (
                    <a href={c.url} className="link-draw" target="_blank" rel="noopener noreferrer">
                      {c.name}
                    </a>
                  ) : (
                    c.name
                  )}
                </dd>
              </div>
            ))}
          </dl>
        </section>
      ) : null}

      {next && next.slug !== project.slug ? <NextProject project={next} /> : null}
    </article>
  );
}
