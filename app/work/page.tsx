import type { Metadata } from "next";
import { getAllProjects } from "@/lib/projects";
import { pageMeta } from "@/lib/seo";
import { Meta } from "@/components/type/Meta";
import { SplitReveal } from "@/components/motion/SplitReveal";
import { WorkArchive } from "@/components/work/WorkArchive";

export const metadata: Metadata = pageMeta({
  path: "/work",
  title: "Work",
  description: "Archive of motion design, commercial, music and experimental projects.",
});

export default function WorkPage() {
  const projects = getAllProjects();
  return (
    <div className="wrap pt-[calc(var(--header-h)+4rem)]">
      <div className="flex items-end justify-between gap-6">
        <SplitReveal text="Work" by="chars" as="h1" trigger="load" className="text-mega display-type leading-[1.02]" />
        <Meta className="mb-3 shrink-0">({String(projects.length).padStart(2, "0")})</Meta>
      </div>
      <WorkArchive projects={projects} />
    </div>
  );
}
