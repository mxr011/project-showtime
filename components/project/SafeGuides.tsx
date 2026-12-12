/**
 * Viewer-style safe-area overlay for a card: action-safe and title-safe frames, corner marks,
 * a centre cross and the frame's format, as a monitor in an edit suite shows it. Shown when the
 * parent `group` is hovered or keyboard-focused; pure CSS, decorative (aria-hidden).
 */
function ratioLabel(w: number, h: number) {
  const gcd = (a: number, b: number): number => (b ? gcd(b, a % b) : a);
  const g = gcd(w, h);
  const [rw, rh] = [w / g, h / g];
  // round odd ratios (e.g. 1080×1350 → 4:5) to the nearest common one for display
  const common: [number, number][] = [[16, 9], [9, 16], [4, 5], [1, 1], [4, 3], [21, 9], [2, 3], [3, 2]];
  const best = common.reduce((a, b) => (Math.abs(b[0] / b[1] - w / h) < Math.abs(a[0] / a[1] - w / h) ? b : a));
  return rw <= 32 && rh <= 32 ? `${rw}:${rh}` : `${best[0]}:${best[1]}`;
}

export function SafeGuides({ width, height }: { width: number; height: number }) {
  const show =
    "opacity-0 transition-[opacity,scale] duration-(--duration-base) ease-(--ease-out-expo) group-hover:opacity-100 group-focus-visible:opacity-100";
  return (
    <div aria-hidden="true" className={`pointer-events-none absolute inset-0 z-[1] ${show}`}>
      {/* dim the frame slightly so the guides read on bright footage */}
      <div className="absolute inset-0 bg-carbon/15" />
      {/* action safe (90%) */}
      <div className="absolute inset-[5%] scale-[1.03] outline outline-1 outline-bone/45 transition-[scale] duration-(--duration-slow) ease-(--ease-out-expo) group-hover:scale-100 group-focus-visible:scale-100" />
      {/* title safe (80%) */}
      <div className="absolute inset-[10%] scale-[1.05] border border-dashed border-bone/30 transition-[scale] duration-(--duration-slow) ease-(--ease-out-expo) group-hover:scale-100 group-focus-visible:scale-100" />
      {/* corner marks */}
      {["top-2 left-2 border-t border-l", "top-2 right-2 border-t border-r", "bottom-2 left-2 border-b border-l", "bottom-2 right-2 border-b border-r"].map((c) => (
        <span key={c} className={`absolute size-3 border-bone/80 ${c}`} />
      ))}
      {/* centre cross */}
      <span className="absolute top-1/2 left-1/2 h-px w-4 -translate-x-1/2 bg-signal" />
      <span className="absolute top-1/2 left-1/2 h-4 w-px -translate-y-1/2 bg-signal" />
      {/* format */}
      <span className="meta absolute top-[5%] left-[5%] mt-1.5 ml-2 text-bone/90">
        {ratioLabel(width, height)} · {width}×{height}
      </span>
      <span className="meta absolute right-[10%] bottom-[10%] mr-2 mb-1.5 text-bone/60">Title safe</span>
    </div>
  );
}
