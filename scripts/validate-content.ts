/**
 * npm run validate
 * Validates every project JSON and checks every referenced local asset exists,
 * plus the homepage showreel in content/site.ts.
 * Exit code 1 on any error, so it can gate CI / pre-deploy.
 */
import fs from "node:fs";
import path from "node:path";
import { loadCatalogue, formatErrors } from "../lib/content/load.ts";
import { site } from "../content/site.ts";

const report = loadCatalogue();

// Showreels (hero loop + full reel): poster always required; src/mobileSrc optional but must exist if local.
const reel = site.showreel as { src: string; mobileSrc?: string; poster: string };
const reelIssues: string[] = [];
for (const [name, r] of [["showreel", reel], ["fullReel.media", site.fullReel.media]] as const) {
  for (const [key, ref] of Object.entries({ poster: r.poster, src: r.src, mobileSrc: r.mobileSrc })) {
    if (!ref) {
      if (key === "poster") reelIssues.push(`${name}.poster: required`);
      continue;
    }
    if (/^https:\/\//.test(ref)) continue;
    if (!fs.existsSync(path.join(process.cwd(), "public", ref))) reelIssues.push(`${name}.${key}: missing asset public${ref}`);
    if (path.basename(ref).startsWith("_test-")) reelIssues.push(`${name}.${key}: points at local test media (${ref}), never commit this`);
  }
}
if (reelIssues.length) report.errors.push({ file: "content/site.ts", issues: reelIssues });

if (report.errors.length) {
  console.error(`\nContent validation failed:${formatErrors(report.errors)}\n`);
  process.exit(1);
}
console.log(`\n✔ ${report.projects.length} published project(s) valid${report.drafts.length ? `, ${report.drafts.length} draft(s)` : ""}.`);
for (const p of report.projects) console.log(`  ${String(p.order).padStart(3)}  /projects/${p.slug}  [${p.category}]${p.featured ? "  ★ featured" : ""}`);
console.log(`✔ showreel: ${reel.src ? reel.src : "poster only (no src yet)"} · full reel: ${site.fullReel.media.src} (${site.fullReel.length})\n`);
