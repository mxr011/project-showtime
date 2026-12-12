import type { Metadata } from "next";
import { site } from "@/content/site";
import { Heading } from "@/components/type/Heading";
import { Meta } from "@/components/type/Meta";
import { ContactLinks } from "@/components/layout/ContactLinks";

export const metadata: Metadata = { title: "Contact", description: `Get in touch with ${site.name}.` };

/** PHASE 1 SKELETON. No form/backend in v1, by design: email + profiles only. */
export default function ContactPage() {
  return (
    <div className="wrap flex min-h-[80svh] flex-col justify-center pt-(--header-h)">
      <Meta className="mb-6 block">{site.contact.availability}</Meta>
      <Heading as="h1" size="display">
        <a href={`mailto:${site.contact.email}`} className="break-all transition-colors duration-(--duration-base) hover:text-signal">
          {site.contact.email}
        </a>
      </Heading>
      <ContactLinks className="mt-12" />
      <Meta className="mt-6 block">{site.location}</Meta>
    </div>
  );
}
