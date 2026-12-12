import Link from "next/link";
import Image from "next/image";
import type { Project } from "@/lib/content/types";
import { categoryLabel } from "@/lib/content/types";
import { Meta } from "@/components/type/Meta";

/**
 * Archive / featured card. Thumbnail-led, metadata in mono.
 * Hover: image scale + title shift (CSS only). Preview loops are layered in Phase 3.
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
  const { thumbnail: t } = project;
  return (
    <Link href={`/projects/${project.slug}`} className="group block" aria-label={`${project.title}, ${categoryLabel(project.category)}, ${project.year}`}>
      <div className="relative overflow-hidden bg-surface" style={{ aspectRatio: `${t.width} / ${t.height}` }}>
        <Image
          src={t.src}
          alt={t.alt}
          fill
          sizes={sizes}
          priority={priority}
          className="object-cover transition-transform duration-(--duration-slow) ease-(--ease-out-expo) group-hover:scale-[1.035] group-focus-visible:scale-[1.035]"
        />
      </div>
      <div className="mt-3 flex items-baseline justify-between gap-4">
        <h3 className="text-lead font-semibold tracking-tight transition-transform duration-(--duration-base) ease-(--ease-out-expo) group-hover:translate-x-2">
          {project.title}
        </h3>
        <Meta className="shrink-0">
          {index !== undefined && <span className="mr-3">{String(index + 1).padStart(2, "0")}</span>}
          {categoryLabel(project.category)} · {project.year}
        </Meta>
      </div>
    </Link>
  );
}
