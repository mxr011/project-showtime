"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { site } from "@/content/site";

/**
 * Phase 1 header: conventional, accessible baseline.
 * The experimental navigation layer (Phase 4) builds on top of this, not instead of it.
 */
export function SiteHeader() {
  const pathname = usePathname();
  const isActive = (href: string) => pathname === href || pathname.startsWith(`${href}/`);

  return (
    <header className="fixed inset-x-0 top-0 z-50 mix-blend-difference">
      <div className="wrap flex h-(--header-h) items-center justify-between">
        <Link href="/" className="meta text-bone" aria-label={`${site.name}: home`}>
          {site.name}
        </Link>
        <nav aria-label="Primary">
          <ul className="flex gap-6 md:gap-10">
            {site.nav.map((item) => (
              <li key={item.href}>
                <Link
                  href={item.href}
                  aria-current={isActive(item.href) ? "page" : undefined}
                  className="meta link-draw text-bone aria-[current=page]:bg-size-[100%_1px]"
                >
                  {item.label}
                </Link>
              </li>
            ))}
          </ul>
        </nav>
      </div>
    </header>
  );
}
