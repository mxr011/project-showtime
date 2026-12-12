/**
 * npm run validate
 * Validates every project JSON and checks every referenced local asset exists.
 * Exit code 1 on any error, so it can gate CI / pre-deploy.
 */
import { loadCatalogue, formatErrors } from "../lib/content/load.ts";

const report = loadCatalogue();
if (report.errors.length) {
  console.error(`\nContent validation failed:${formatErrors(report.errors)}\n`);
  process.exit(1);
}
console.log(`\n✔ ${report.projects.length} published project(s) valid${report.drafts.length ? `, ${report.drafts.length} draft(s)` : ""}.`);
for (const p of report.projects) console.log(`  ${String(p.order).padStart(3)}  /projects/${p.slug}  [${p.category}]${p.featured ? "  ★ featured" : ""}`);
console.log("");
