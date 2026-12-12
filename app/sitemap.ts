import type { MetadataRoute } from "next";
import { getAllProjects } from "@/lib/projects";
import { siteUrl } from "@/content/site";

export default function sitemap(): MetadataRoute.Sitemap {
  const base = siteUrl();
  const pages = ["", "/work", "/about", "/contact"].map((p) => ({ url: `${base}${p}` }));
  const projects = getAllProjects().map((p) => ({ url: `${base}/projects/${p.slug}` }));
  return [...pages, ...projects];
}
