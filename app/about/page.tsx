import type { Metadata } from "next";
import { site } from "@/content/site";
import { Heading } from "@/components/type/Heading";
import { Meta } from "@/components/type/Meta";

export const metadata: Metadata = { title: "About", description: site.about.lead };

/** PHASE 1 SKELETON. Editorial layout and portrait/media land in Phase 4. */
export default function AboutPage() {
  return (
    <div className="wrap pt-[calc(var(--header-h)+4rem)]">
      <Heading as="h1" size="display">About</Heading>
      <div className="grid-editorial mt-16 gap-y-10">
        <p className="col-span-4 text-lead md:col-span-8 lg:col-span-8">{site.about.lead}</p>
        <div className="col-span-4 space-y-6 md:col-span-5 lg:col-span-6 lg:col-start-4">
          {site.about.body.map((p, i) => <p key={i} className="max-w-[65ch] text-bone/80">{p}</p>)}
        </div>
        <div className="col-span-4 md:col-span-3 lg:col-span-3 lg:col-start-10">
          <Meta as="h2">Services</Meta>
          <ul className="mt-3 space-y-1">{site.about.services.map((s) => <li key={s}>{s}</li>)}</ul>
        </div>
      </div>
    </div>
  );
}
