import Link from "next/link";
import { site } from "@/content/site";
import { Meta } from "@/components/type/Meta";
import { ContactLinks } from "./ContactLinks";

export function SiteFooter() {
  return (
    <footer className="wrap mt-(--spacing-section) border-t hairline pt-10 pb-8">
      <div className="grid-editorial gap-y-10">
        <div className="col-span-4 md:col-span-4 lg:col-span-6">
          <a href={`mailto:${site.contact.email}`} className="text-lead link-draw hit-area font-medium tracking-tight">
            {site.contact.email}
          </a>
        </div>
        <div className="col-span-4 md:col-span-4 lg:col-span-6 lg:justify-self-end">
          <ContactLinks />
        </div>
      </div>
      <div className="mt-16 flex flex-wrap items-end justify-between gap-4">
        <Meta>
          © {new Date().getFullYear()} {site.name}
        </Meta>
        <Link href="#top" className="meta link-draw hit-area text-concrete">
          Back to top ↑
        </Link>
      </div>
    </footer>
  );
}
