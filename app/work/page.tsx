import type { Metadata } from "next";
import { getAllProjects } from "@/lib/projects";
import { pageMeta } from "@/lib/seo";
import { Meta } from "@/components/type/Meta";
import { SplitReveal } from "@/components/motion/SplitReveal";
import { WorkArchive } from "@/components/work/WorkArchive";
import { ClipReveal } from "@/components/motion/ClipReveal";
import { LazyVideo } from "@/components/media/LazyVideo";
import { site } from "@/content/site";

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
        <div className="flex items-end gap-6">
          <SplitReveal text="Work" by="chars" as="h1" trigger="load" className="text-mega display-type leading-[1.02]" />
          <Meta className="mb-3 shrink-0">({String(projects.length).padStart(2, "0")})</Meta>
        </div>
        {/* Short reel loop in a monitor-style window (tablet and up), echoing the homepage frame. */}
        <figure className="mb-3 hidden w-[min(26rem,36vw)] shrink-0 md:block">
          <figcaption className="mb-2.5 flex items-center gap-3">
            <span aria-hidden="true" className="size-1.5 rounded-full bg-signal" />
            <span className="meta text-bone">Reel</span>
            <span className="meta text-concrete">Loop</span>
          </figcaption>
          <ClipReveal draw>
            <div className="relative aspect-video overflow-hidden bg-surface outline outline-1 -outline-offset-1 outline-bone/35">
              <LazyVideo media={site.workReel} />
            </div>
          </ClipReveal>
        </figure>
      </div>
      <WorkArchive projects={projects} />
    </div>
  );
}
