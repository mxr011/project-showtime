import Link from "next/link";
import type { Project } from "@/lib/content/types";
import { categoryLabel } from "@/lib/content/types";
import { Meta } from "@/components/type/Meta";
import { CardMedia } from "./CardMedia";
import { SafeGuides } from "./SafeGuides";
import { AwardFrame } from "./AwardFrame";

/**
 * Archive / listing card. Thumbnail-led, preview loop on hover with a safe-area overlay, metadata in mono.
 */
export function ProjectCard({
  project,
  sizes = "(min-width: 64rem) 33vw, (min-width: 48rem) 50vw, 100vw",
  priority = false,
  index,
}: {
  project: Project;
  sizes?: string;
  priority?: boolean;
  index?: number;
}) {
  return (
    <Link href={`/projects/${project.slug}`} className="group block">
      {/* The link is named by its visible title and metadata; the thumbnail would only repeat it. */}
      <div aria-hidden="true" className="relative">
        <CardMedia thumbnail={project.thumbnail} preview={project.preview} sizes={sizes} priority={priority} ratio="16 / 9" />
        <SafeGuides width={project.hero.width} height={project.hero.height} />
        <AwardFrame awards={project.awards} size="sm" />
      </div>
      <div className="mt-3 flex items-baseline justify-between gap-4">
        {/* h2: cards sit directly under the archive h1 */}
        <h2 className="text-lead font-semibold tracking-tight text-balance transition-transform duration-(--duration-base) ease-(--ease-out-expo) group-hover:translate-x-2">
          {project.title}
        </h2>
        <Meta className="shrink-0">
          {index !== undefined && <span className="mr-3">{String(index + 1).padStart(2, "0")}</span>}
          {project.year}
        </Meta>
      </div>
      <Meta className="mt-1 block">
        {project.client ? `${project.client} · ` : ""}
        {categoryLabel(project.category)}
        {project.awards?.length ? <span className="text-signal"> · Award winner</span> : null}
      </Meta>
    </Link>
  );
}
