import Link from "next/link";
import type { Project } from "@/lib/content/types";
import { categoryLabel } from "@/lib/content/types";
import { Meta } from "@/components/type/Meta";
import { CardMedia } from "./CardMedia";

/** Closing block of a project page: the next project as one large, inviting target. */
export function NextProject({ project }: { project: Project }) {
  return (
    <nav aria-label="Next project" className="wrap mt-(--spacing-section) border-t hairline pt-6">
      <Link href={`/projects/${project.slug}`} className="group grid-editorial items-end gap-y-6">
        <div className="col-span-4 md:col-span-4 lg:col-span-6">
          <Meta className="mb-4 block">Next project →</Meta>
          <span className="block text-heading display-type text-balance transition-colors sm:text-display duration-(--duration-base) group-hover:text-signal">
            {project.title}
          </span>
          <Meta className="mt-4 block">
            {project.client ? `${project.client} · ` : ""}
            {categoryLabel(project.category)} · {project.year}
          </Meta>
        </div>
        <div className="col-span-4 md:col-span-4 lg:col-span-5 lg:col-start-8">
          <CardMedia thumbnail={project.thumbnail} preview={project.preview} sizes="(min-width: 64rem) 40vw, 100vw" />
        </div>
      </Link>
    </nav>
  );
}
