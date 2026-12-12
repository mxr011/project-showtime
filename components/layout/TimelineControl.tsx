"use client";

import { useEffect, useRef, useState } from "react";
import { EXTRAS_EVENT, GRAPH_EXTRAS, loadExtras, resetExtras, toggleExtra, type GraphExtra } from "@/components/motion/AmbientField";

/**
 * Visitor control for the living background: a small "Timeline" chip (bottom right) that
 * opens a panel to switch each layer of the graph field, or the whole field, on and off.
 * Choices persist (localStorage). Esc or a click outside closes it.
 */
export function TimelineControl() {
  const [open, setOpen] = useState(false);
  const [on, setOn] = useState<Set<GraphExtra>>(new Set());
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const sync = () => setOn(new Set(loadExtras()));
    sync();
    window.addEventListener(EXTRAS_EVENT, sync);
    return () => window.removeEventListener(EXTRAS_EVENT, sync);
  }, []);

  useEffect(() => {
    if (!open) return;
    const key = (e: KeyboardEvent) => e.key === "Escape" && setOpen(false);
    const click = (e: PointerEvent) => !ref.current?.contains(e.target as Node) && setOpen(false);
    window.addEventListener("keydown", key);
    window.addEventListener("pointerdown", click);
    return () => {
      window.removeEventListener("keydown", key);
      window.removeEventListener("pointerdown", click);
    };
  }, [open]);

  const off = on.has("off");

  return (
    <div ref={ref} className="meta fixed right-3 bottom-3 z-[45] hidden text-concrete [.js_&]:block">
      {open && (
        <div id="timeline-panel" role="group" aria-label="Background layers" className="mb-2 flex flex-col gap-2.5 bg-carbon px-4 py-3 outline outline-1 outline-line-strong">
          {GRAPH_EXTRAS.map((x) => (
            <button
              key={x.id}
              type="button"
              aria-pressed={on.has(x.id)}
              disabled={off}
              onClick={() => toggleExtra(x.id)}
              className={`text-left transition-colors disabled:opacity-40 ${on.has(x.id) ? "text-bone" : "hover:text-bone"}`}
            >
              <span aria-hidden="true" className={on.has(x.id) ? "text-signal" : ""}>{on.has(x.id) ? "■" : "□"}</span> {x.label}
            </button>
          ))}
          <div className="mt-1 flex justify-between gap-4 border-t hairline pt-2.5">
            <button type="button" aria-pressed={off} onClick={() => toggleExtra("off")} className="hover:text-bone">
              {off ? "Background on" : "Background off"}
            </button>
            <button type="button" onClick={resetExtras} className="hover:text-bone">Reset</button>
          </div>
        </div>
      )}
      <button
        type="button"
        aria-expanded={open}
        aria-controls="timeline-panel"
        onClick={() => setOpen((o) => !o)}
        className="hit-area ml-auto flex items-center gap-2 bg-carbon px-3 py-2 text-bone outline outline-1 outline-line"
      >
        <span aria-hidden="true" className={off ? "text-concrete" : "text-signal"}>▍</span>
        Timeline
      </button>
    </div>
  );
}
