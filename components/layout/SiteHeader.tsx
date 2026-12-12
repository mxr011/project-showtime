"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { site } from "@/content/site";
import { SiteIndex, type IndexProject } from "./SiteIndex";

/**
 * Header: an accessible baseline (plain links, work without JS) plus the
 * experimental Index layer. With JS on small screens the links fold into "Menu".
 */
export function SiteHeader({ projects }: { projects: IndexProject[] }) {
  const pathname = usePathname();
  const isActive = (href: string) => (href === "/" ? pathname === "/" : pathname === href || pathname.startsWith(`${href}/`));

  return (
    <header className="fixed inset-x-0 top-0 z-50 mix-blend-difference">
      <div className="wrap flex h-(--header-h) items-center justify-between">
        <Link href="/" className="meta hit-area text-bone" aria-label={`${site.name}: home`}>
          {site.name}
        </Link>
        <div className="flex items-center gap-6 md:gap-10">
          <nav aria-label="Primary" className="max-md:[.js_&]:hidden">
            <ul className="flex gap-6 md:gap-10">
              {site.nav.map((item) => (
                <li key={item.href}>
                  <Link
                    href={item.href}
                    aria-current={isActive(item.href) ? "page" : undefined}
                    className="meta link-draw hit-area text-bone aria-[current=page]:bg-size-[100%_1px]"
                  >
                    {item.label}
                  </Link>
                </li>
              ))}
            </ul>
          </nav>
          <SiteIndex projects={projects} isActive={isActive} />
        </div>
      </div>
    </header>
  );
}
