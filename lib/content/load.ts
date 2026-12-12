/**
 * Reads and validates every project in content/projects/*.json.
 * Pure Node (fs/path) so it runs both inside Next (build/dev) and in
 * scripts/validate-content.ts.
 */
import fs from "node:fs";
import path from "node:path";
import { validateProject, validateCatalogue } from "./schema.ts";
import type { Project } from "./types.ts";

export type LoadReport = {
  projects: Project[];          // valid, non-draft, sorted by order
  drafts: Project[];
  errors: { file: string; issues: string[] }[];
};

export function loadCatalogue(root: string = process.cwd()): LoadReport {
  const dir = path.join(root, "content", "projects");
  const publicDir = path.join(root, "public");
  const report: LoadReport = { projects: [], drafts: [], errors: [] };
  if (!fs.existsSync(dir)) return report;

  const files = fs.readdirSync(dir).filter((f) => f.endsWith(".json")).sort();
  const valid: Project[] = [];

  for (const file of files) {
    const rel = `content/projects/${file}`;
    let data: unknown;
    try {
      data = JSON.parse(fs.readFileSync(path.join(dir, file), "utf8"));
    } catch (e) {
      report.errors.push({ file: rel, issues: [`invalid JSON: ${(e as Error).message}`] });
      continue;
    }
    const { project, issues, localRefs } = validateProject(data, file.replace(/\.json$/, ""));
    for (const ref of localRefs) {
      const clean = decodeURI(ref.split("?")[0]);
      if (!fs.existsSync(path.join(publicDir, clean))) issues.push(`missing asset: public${clean}`);
    }
    if (issues.length || !project) report.errors.push({ file: rel, issues });
    else valid.push(project);
  }

  const crossIssues = validateCatalogue(valid);
  if (crossIssues.length) report.errors.push({ file: "content/projects (catalogue)", issues: crossIssues });

  valid.sort((a, b) => a.order - b.order);
  report.projects = valid.filter((p) => !p.draft);
  report.drafts = valid.filter((p) => p.draft);
  return report;
}

export function formatErrors(errors: LoadReport["errors"]): string {
  return errors.map((e) => `\n  ✖ ${e.file}\n${e.issues.map((i) => `      – ${i}`).join("\n")}`).join("\n");
}
