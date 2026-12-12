import type { Metadata } from "next";
import { pageMeta } from "@/lib/seo";
import Link from "next/link";
import { site } from "@/content/site";
import { Meta } from "@/components/type/Meta";
import { SplitReveal } from "@/components/motion/SplitReveal";
import { ContactLinks } from "@/components/layout/ContactLinks";
import { CopyEmail } from "@/components/layout/CopyEmail";

export const metadata: Metadata = pageMeta({ path: "/contact", title: "Contact", description: `Get in touch with ${site.name}.` });

/** Email + profiles only, by design (no form or backend in v1). Empty optional fields are hidden. */
export default function ContactPage() {
  const { email, availability } = site.contact;
  return (
    <div className="wrap flex min-h-[85svh] flex-col justify-end pt-[calc(var(--header-h)+4rem)]">
      <Meta className="mb-6 block">{availability || "Contact"}</Meta>
      <SplitReveal text="Let’s make something move." by="words" as="h1" trigger="load" className="max-w-[14ch] text-display display-type text-balance" />

      <div className="mt-16 border-t hairline pt-8 md:mt-24">
        <a
          href={`mailto:${email}`}
          className="block text-heading font-semibold tracking-tight break-all transition-colors duration-(--duration-base) hover:text-signal focus-visible:text-signal"
        >
          {email}
        </a>
        <div className="mt-6 flex flex-wrap items-baseline gap-x-10 gap-y-4">
          <CopyEmail email={email} />
          <ContactLinks />
        </div>
      </div>

      <div className="mt-16 flex flex-wrap items-end justify-between gap-4">
        {site.location ? <Meta>{site.location}</Meta> : <span />}
        <Link href="/work" className="meta link-draw hit-area text-bone">
          Selected work →
        </Link>
      </div>
    </div>
  );
}
