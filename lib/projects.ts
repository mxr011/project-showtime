/**
 * Server-side project queries. Import only from Server Components,
 * route handlers or generateStaticParams/generateMetadata.
 * Invalid content throws with a readable report, failing dev and build loudly.
 */
import { loadCatalogue, formatErrors } from "./content/load.ts";
import { CATEGORIES, type CategorySlug, type Project } from "./content/types.ts";

let cache: Project[] | null = null;

export function getAllProjects(): Project[] {
  if (cache && process.env.NODE_ENV === "production") return cache;
  const report = loadCatalogue();
  if (report.errors.length) {
    throw new Error(`Project content is invalid. Fix the following, or run \`npm run validate\`:${formatErrors(report.errors)}\n`);
  }
  cache = report.projects;
  return cache;
}

export const getProject = (slug: string) => getAllProjects().find((p) => p.slug === slug);
export const getFeaturedProjects = () => getAllProjects().filter((p) => p.featured);
export const getProjectsByCategory = (c: CategorySlug) => getAllProjects().filter((p) => p.category === c);

export function getAdjacentProjects(slug: string) {
  const all = getAllProjects();
  const i = all.findIndex((p) => p.slug === slug);
  if (i === -1) return { prev: undefined, next: undefined };
  return { prev: all[(i - 1 + all.length) % all.length], next: all[(i + 1) % all.length] };
}

export { categoryLabel } from "./content/types.ts";
export { CATEGORIES };
export type { Project, CategorySlug };
