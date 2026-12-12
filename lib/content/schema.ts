/**
 * Dependency-free validation for project content.
 * Shared by the site (build fails on invalid content) and by
 * `npm run validate` (scripts/validate-content.ts).
 * Uses relative .ts imports so it also runs under plain Node.
 */
import { CATEGORIES, type Project } from "./types.ts";

type Issues = string[];
type Obj = Record<string, unknown>;

const SLUG_RE = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;
const isObj = (v: unknown): v is Obj => typeof v === "object" && v !== null && !Array.isArray(v);
const isStr = (v: unknown): v is string => typeof v === "string" && v.trim().length > 0;
const isNum = (v: unknown): v is number => typeof v === "number" && Number.isFinite(v);

export const isExternal = (src: string) => /^https:\/\//.test(src);

function checkSrc(v: unknown, path: string, issues: Issues, localRefs: string[]) {
  if (!isStr(v)) return issues.push(`${path}: required string`);
  if (isExternal(v)) return;
  if (!v.startsWith("/")) return issues.push(`${path}: must start with "/" (path under public/) or "https://" — got "${v}"`);
  localRefs.push(v);
}

function checkMedia(m: unknown, path: string, issues: Issues, refs: string[], allowed?: string[]) {
  if (!isObj(m)) return issues.push(`${path}: must be an object`);
  const t = m.type;
  if (allowed && !allowed.includes(String(t))) return issues.push(`${path}.type: must be ${allowed.join(" | ")}`);
  if (!isNum(m.width) || m.width <= 0) issues.push(`${path}.width: positive number required (prevents layout shift)`);
  if (!isNum(m.height) || m.height <= 0) issues.push(`${path}.height: positive number required (prevents layout shift)`);

  switch (t) {
    case "image":
      checkSrc(m.src, `${path}.src`, issues, refs);
      if (typeof m.alt !== "string") issues.push(`${path}.alt: required (use "" only for purely decorative images)`);
      break;
    case "video":
      checkSrc(m.src, `${path}.src`, issues, refs);
      checkSrc(m.poster, `${path}.poster`, issues, refs);
      if (m.mobileSrc !== undefined) checkSrc(m.mobileSrc, `${path}.mobileSrc`, issues, refs);
      if (!isStr(m.alt)) issues.push(`${path}.alt: required description of the video`);
      if (m.mode !== undefined && m.mode !== "loop" && m.mode !== "film") issues.push(`${path}.mode: "loop" | "film"`);
      if (isStr(m.src) && /\.(mov|prores|mxf|avi)$/i.test(m.src)) issues.push(`${path}.src: master formats are not allowed on the web — export a compressed MP4`);
      break;
    case "embed":
      if (!isStr(m.url) || !isExternal(m.url)) issues.push(`${path}.url: https URL required`);
      checkSrc(m.poster, `${path}.poster`, issues, refs);
      if (!isStr(m.title)) issues.push(`${path}.title: required (iframe title for accessibility)`);
      if (!["vimeo", "youtube", "other"].includes(String(m.provider))) issues.push(`${path}.provider: vimeo | youtube | other`);
      break;
    default:
      issues.push(`${path}.type: must be "image" | "video" | "embed"`);
  }
}

export type ValidationResult = { project?: Project; issues: Issues; localRefs: string[] };

/** Validate one parsed project JSON. `fileSlug` is the filename without extension. */
export function validateProject(data: unknown, fileSlug: string): ValidationResult {
  const issues: Issues = [];
  const localRefs: string[] = [];
  if (!isObj(data)) return { issues: ["root: must be a JSON object"], localRefs };
  const d = data;

  if (!isStr(d.slug) || !SLUG_RE.test(d.slug)) issues.push(`slug: lowercase-kebab-case required`);
  else if (d.slug !== fileSlug) issues.push(`slug: "${d.slug}" must match filename "${fileSlug}.json"`);
  if (!isStr(d.title)) issues.push("title: required");
  const cats = CATEGORIES.map((c) => c.slug) as string[];
  if (!cats.includes(String(d.category))) issues.push(`category: one of ${cats.join(", ")}`);
  if (!isNum(d.year) || d.year < 1990 || d.year > 2100) issues.push("year: four-digit number required");
  if (!isStr(d.summary)) issues.push("summary: required one-liner");
  else if ((d.summary as string).length > 200) issues.push("summary: keep under 200 characters");
  if (!Array.isArray(d.description) || d.description.length === 0 || !d.description.every(isStr))
    issues.push("description: non-empty array of paragraph strings");
  if (!Array.isArray(d.role) || d.role.length === 0 || !d.role.every(isStr)) issues.push("role: non-empty array of strings");
  if (d.client !== undefined && !isStr(d.client)) issues.push("client: string if present");
  if (typeof d.featured !== "boolean") issues.push("featured: true | false");
  if (!isNum(d.order)) issues.push("order: number required");
  if (d.draft !== undefined && typeof d.draft !== "boolean") issues.push("draft: boolean if present");

  if (d.credits !== undefined) {
    if (!Array.isArray(d.credits)) issues.push("credits: array if present");
    else d.credits.forEach((c, i) => {
      if (!isObj(c) || !isStr(c.role) || !isStr(c.name)) issues.push(`credits[${i}]: { role, name } required`);
    });
  }
  if (d.awards !== undefined) {
    if (!Array.isArray(d.awards)) issues.push("awards: array if present");
    else d.awards.forEach((a, i) => {
      if (!isObj(a) || !isStr(a.show) || !isStr(a.result) || !isNum(a.year) || (a.category !== undefined && !isStr(a.category)))
        issues.push(`awards[${i}]: { show, result, year, category? } required`);
    });
  }
  if (d.links !== undefined) {
    if (!Array.isArray(d.links)) issues.push("links: array if present");
    else d.links.forEach((l, i) => {
      if (!isObj(l) || !isStr(l.label) || !isStr(l.url)) issues.push(`links[${i}]: { label, url } required`);
    });
  }
  if (d.tags !== undefined && (!Array.isArray(d.tags) || !d.tags.every(isStr))) issues.push("tags: array of strings if present");

  checkMedia(d.thumbnail, "thumbnail", issues, localRefs, ["image"]);
  if (d.preview !== undefined) checkMedia(d.preview, "preview", issues, localRefs, ["video"]);
  checkMedia(d.hero, "hero", issues, localRefs);
  if (d.gallery !== undefined) {
    if (!Array.isArray(d.gallery)) issues.push("gallery: array if present");
    else d.gallery.forEach((m, i) => checkMedia(m, `gallery[${i}]`, issues, localRefs));
  }

  return { project: issues.length ? undefined : (d as unknown as Project), issues, localRefs };
}

/** Cross-project checks: unique slugs and orders. */
export function validateCatalogue(projects: Project[]): Issues {
  const issues: Issues = [];
  const seen = new Map<number, string>();
  for (const p of projects) {
    const prev = seen.get(p.order);
    if (prev) issues.push(`order ${p.order} is used by both "${prev}" and "${p.slug}" — orders must be unique`);
    seen.set(p.order, p.slug);
  }
  return issues;
}
