import { site } from "@/content/site";

/** External profile links. Shared by footer, contact and about. */
export function ContactLinks({ className = "" }: { className?: string }) {
  if (site.contact.links.length === 0) return null;
  return (
    <ul className={`flex flex-wrap gap-x-6 gap-y-2 ${className}`}>
      {site.contact.links.map((l) => (
        <li key={l.url}>
          <a href={l.url} target="_blank" rel="noopener noreferrer" className="meta link-draw hit-area text-bone">
            {l.label} <span aria-hidden>↗</span>
            <span className="sr-only"> (opens in a new tab)</span>
          </a>
        </li>
      ))}
    </ul>
  );
}
