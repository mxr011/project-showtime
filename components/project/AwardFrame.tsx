import { awardLabel, type Award } from "@/lib/content/types";

/**
 * Marks award-winning work wherever its media appears: a Signal hairline frame with heavier
 * corner brackets (like crop marks on a print proof that passed) and a Signal plate naming the
 * top award. Sits inside the media's positioned, overflow-hidden container; decorative here, so
 * each placement also states the award in text nearby.
 */
export function AwardFrame({ awards, size = "md" }: { awards?: Award[]; size?: "sm" | "md" }) {
  if (!awards?.length) return null;
  const top = awards[0];
  const more = awards.length - 1;
  const corner = size === "sm" ? "size-4" : "size-6";
  const inset = size === "sm" ? "inset-2" : "inset-3";
  return (
    <div aria-hidden="true" className="pointer-events-none absolute inset-0 z-[2]">
      <div className="absolute inset-0 outline outline-1 -outline-offset-1 outline-signal/70" />
      {["top-0 left-0 border-t-2 border-l-2", "top-0 right-0 border-t-2 border-r-2", "bottom-0 left-0 border-b-2 border-l-2", "right-0 bottom-0 border-r-2 border-b-2"].map((c) => (
        <span key={c} className={`absolute ${corner} border-signal ${c}`} />
      ))}
      <div className={`absolute ${inset} top-auto right-auto flex items-center gap-2 bg-signal px-2 py-1 text-carbon`}>
        <svg viewBox="0 0 12 12" className="size-3 shrink-0" aria-hidden="true">
          <path d="M6 0.8 7.5 4.3 11.2 4.6 8.4 7 9.3 10.7 6 8.7 2.7 10.7 3.6 7 0.8 4.6 4.5 4.3Z" fill="currentColor" />
        </svg>
        <span className="meta whitespace-nowrap text-carbon">
          {awardLabel(top)}
          {more > 0 && <span className="opacity-60"> +{more}</span>}
        </span>
      </div>
    </div>
  );
}
