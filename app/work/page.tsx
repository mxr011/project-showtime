import type { Metadata } from "next";
import { getAllProjects, CATEGORIES } from "@/lib/projects";
import { Heading } from "@/components/type/Heading";
import { Meta } from "@/components/type/Meta";
import { ProjectCard } from "@/components/project/ProjectCard";

export const metadata: Metadata = {
  title: "Work",
  description: "Archive of motion design, commercial, music and experimental projects.",
};

/** PHASE 1 SKELETON. Category filtering (CategoryFilter) and archive layouts land in Phase 3. */
export default function WorkPage() {
  const projects = getAllProjects();
  return (
    <div className="wrap pt-[calc(var(--header-h)+4rem)]">
      <Heading as="h1" size="display">Work</Heading>
      <ul className="mt-8 flex flex-wrap gap-x-6 gap-y-2" aria-label="Categories">
        {CATEGORIES.map((c) => (
          <li key={c.slug}>
            <Meta>{c.label} ({projects.filter((p) => p.category === c.slug).length})</Meta>
          </li>
        ))}
      </ul>
      <div className="mt-16 grid gap-x-(--spacing-gutter) gap-y-16 md:grid-cols-2 lg:grid-cols-3">
        {projects.map((p, i) => (
          <ProjectCard key={p.slug} project={p} index={i} priority={i < 3} />
        ))}
      </div>
    </div>
  );
}
