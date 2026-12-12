"use client";

import { useEffect, useRef, useState } from "react";

/**
 * The living background: a graph-editor field. A faint value grid, three speed curves that
 * slowly breathe, and a playhead crossing the screen every 48 s. Slow and quiet on purpose:
 * the work stays the focal point, but no text-only view ever sits on dead black.
 *
 * - One fixed canvas behind content (place it with a negative z-index in its stacking context).
 * - Every frame is a pure function of the clock, so several instances (behind the page, and
 *   inside the opaque homepage curtain) always show the same picture and line up exactly.
 * - ~30 fps, nothing drawn while off screen or in a hidden tab, DPR capped at 1.5.
 * - Reduced motion: one still frame. No JS: plain Carbon.
 */

const BONE = "234,232,226";
const T0 = 1_700_000_000_000; // shared epoch so instances agree
const PLAYHEAD_PERIOD = 48; // seconds per sweep
const FPS = 25; // timecode on the ruler

// ---- EXPERIMENT: optional extras, toggled from the temporary panel below ----
export type GraphExtra = "keys" | "ruler" | "scroll" | "signal" | "more";
export const GRAPH_EXTRAS: { id: GraphExtra; label: string }[] = [
  { id: "keys", label: "Keyframes" },
  { id: "ruler", label: "Ruler + timecode" },
  { id: "scroll", label: "Scroll-driven" },
  { id: "signal", label: "Signal playhead" },
  { id: "more", label: "More curves" },
];
const EXTRAS_KEY = "graph-extras";
const EXTRAS_EVENT = "graph-extras-change";
let extras = new Set<GraphExtra>();
function loadExtras() {
  try {
    const q = new URLSearchParams(window.location.search).get("gx");
    const raw = q ?? localStorage.getItem(EXTRAS_KEY) ?? "";
    if (q !== null) localStorage.setItem(EXTRAS_KEY, q);
    extras = new Set(raw.split(",").filter(Boolean) as GraphExtra[]);
  } catch {}
  return extras;
}
export function toggleExtra(id: GraphExtra) {
  const next = new Set(loadExtras());
  if (next.has(id)) next.delete(id);
  else next.add(id);
  localStorage.setItem(EXTRAS_KEY, [...next].join(","));
  window.dispatchEvent(new Event(EXTRAS_EVENT));
}

// Shared clock (one per page, so every instance agrees). Scroll-driven mode adds time while
// the page scrolls, so the curves flow faster and ease back when you stop; the playhead
// follows your position on the page.
let warp = 0;
let lastNow = 0;
let velocity = 0;
let lastScroll = -1;
let playhead = 0;
function clock(now: number) {
  if (now !== lastNow) {
    const dt = lastNow ? Math.min(0.1, (now - lastNow) / 1000) : 0;
    lastNow = now;
    const y = window.scrollY;
    if (lastScroll >= 0) velocity = Math.min(velocity + Math.abs(y - lastScroll) * 0.02, 40);
    lastScroll = y;
    if (extras.has("scroll")) warp += dt * velocity;
    velocity *= 0.9;
    const max = document.documentElement.scrollHeight - window.innerHeight;
    const target = max > 0 ? y / max : 0;
    playhead += (target - playhead) * 0.12;
  }
  return (Date.now() - T0) / 1000 + warp;
}
let monoFont = "monospace";

function draw(c: CanvasRenderingContext2D, w: number, h: number, t: number) {
  // Value grid
  const step = Math.max(64, Math.round(w / 18));
  c.strokeStyle = `rgba(${BONE},0.035)`;
  c.lineWidth = 1;
  c.beginPath();
  for (let x = (w % step) / 2; x < w; x += step) {
    c.moveTo(Math.round(x) + 0.5, 0);
    c.lineTo(Math.round(x) + 0.5, h);
  }
  for (let y = (h % step) / 2; y < h; y += step) {
    c.moveTo(0, Math.round(y) + 0.5);
    c.lineTo(w, Math.round(y) + 0.5);
  }
  c.stroke();

  // Speed curves: one ease bell per segment, drifting and changing sharpness
  const n = extras.has("more") ? 5 : 3;
  for (let i = 0; i < n; i++) {
    const base = n === 3 ? h * (0.3 + i * 0.22) : h * (0.2 + i * 0.15);
    const amp = h * (0.09 + 0.03 * Math.sin(t * 0.04 + i));
    const sharp = 4 + 3 * Math.sin(t * 0.03 + i * 2.1);
    const alpha = n === 3 ? 0.09 - i * 0.02 : 0.085 - (i % 3) * 0.015;
    c.strokeStyle = `rgba(${BONE},${alpha})`;
    c.lineWidth = 1.25;
    c.beginPath();
    for (let x = 0; x <= w; x += 6) {
      const u = (x / w) * 2 + t * 0.012 + i * 0.37;
      const bell = Math.pow(Math.sin(Math.PI * (u - Math.floor(u))), sharp);
      const y = base - bell * amp;
      if (x === 0) c.moveTo(x, y);
      else c.lineTo(x, y);
    }
    c.stroke();

    if (extras.has("keys")) {
      // keyframes where each ease starts/ends and at its peak, with flat (eased) tangent handles
      const shift = t * 0.012 + i * 0.37;
      c.strokeStyle = `rgba(${BONE},${alpha + 0.06})`;
      c.fillStyle = `rgba(${BONE},${alpha + 0.06})`;
      c.lineWidth = 1;
      for (let k = Math.floor(shift) - 1; k <= Math.ceil(shift + 2) + 1; k++) {
        const x0 = ((k - shift) / 2) * w;
        const xp = x0 + w / 4;
        const handle = (w / 4) * (0.18 + 0.5 / sharp);
        for (const [x, y] of [[x0, base], [xp, base - amp]] as const) {
          if (x < -20 || x > w + 20) continue;
          c.beginPath();
          c.moveTo(x - handle, y);
          c.lineTo(x + handle, y);
          c.stroke();
          c.fillRect(x - handle - 1.5, y - 1.5, 3, 3);
          c.fillRect(x + handle - 1.5, y - 1.5, 3, 3);
          c.save();
          c.translate(x, y);
          c.rotate(Math.PI / 4);
          c.strokeRect(-3.5, -3.5, 7, 7);
          c.restore();
        }
      }
    }
  }

  // Playhead
  const prog = extras.has("scroll") ? playhead : (t % PLAYHEAD_PERIOD) / PLAYHEAD_PERIOD;
  const px = Math.round(prog * w);
  const head = extras.has("signal") ? "215,255,0" : BONE;
  c.strokeStyle = `rgba(${head},${extras.has("signal") ? 0.28 : 0.12})`;
  c.beginPath();
  c.moveTo(px + 0.5, 0);
  c.lineTo(px + 0.5, h);
  c.stroke();
  c.fillStyle = `rgba(${head},${extras.has("signal") ? 0.6 : 0.2})`;
  c.fillRect(px - 3, 0, 7, 7);

  if (extras.has("ruler")) {
    // frame ruler along the bottom edge, timecode at the playhead
    const total = PLAYHEAD_PERIOD * FPS;
    const minor = step / 5;
    c.strokeStyle = `rgba(${BONE},0.1)`;
    c.beginPath();
    let k = 0;
    for (let x = (w % step) / 2; x < w; x += minor, k++) {
      const len = k % 5 === 0 ? 10 : 4;
      c.moveTo(Math.round(x) + 0.5, h);
      c.lineTo(Math.round(x) + 0.5, h - len);
    }
    c.stroke();
    c.font = `10px ${monoFont}`;
    c.fillStyle = `rgba(${BONE},0.16)`;
    for (let x = (w % step) / 2; x < w; x += step) c.fillText(String(Math.round((x / w) * total)).padStart(4, "0"), Math.round(x) + 4, h - 14);
    const f = Math.round(prog * total);
    const tc = [0, 0, Math.floor(f / FPS), f % FPS].map((v) => String(v).padStart(2, "0")).join(":");
    c.fillStyle = `rgba(${head},${extras.has("signal") ? 0.7 : 0.3})`;
    c.fillText(tc, Math.min(px + 6, w - 76), h - 30);
  }
}

export function AmbientField({ className = "" }: { className?: string }) {
  const ref = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = ref.current;
    const ctx = canvas?.getContext("2d");
    if (!canvas || !ctx) return;
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    loadExtras();
    monoFont = getComputedStyle(document.documentElement).getPropertyValue("--font-mono").trim() || "monospace";
    const onExtras = () => {
      loadExtras();
      if (reduced) render(40);
    };
    window.addEventListener(EXTRAS_EVENT, onExtras);
    let raf = 0;
    let last = 0;
    let visible = true;
    let w = 0;
    let h = 0;

    const size = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, 1.5);
      w = window.innerWidth;
      h = window.innerHeight;
      canvas.width = Math.round(w * dpr);
      canvas.height = Math.round(h * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };
    const render = (t: number) => {
      ctx.clearRect(0, 0, w, h);
      draw(ctx, w, h, t);
    };
    const frame = (now: number) => {
      raf = requestAnimationFrame(frame);
      if (!visible || document.hidden || now - last < 33) return; // ~30 fps is plenty for slow motion
      last = now;
      render(clock(now));
    };

    size();
    const io = new IntersectionObserver(([e]) => {
      visible = e.isIntersecting;
    });
    io.observe(canvas.parentElement ?? canvas);
    const onResize = () => {
      size();
      if (reduced) render(40);
    };
    window.addEventListener("resize", onResize);
    if (reduced) render(40);
    else raf = requestAnimationFrame(frame);
    return () => {
      cancelAnimationFrame(raf);
      io.disconnect();
      window.removeEventListener("resize", onResize);
      window.removeEventListener(EXTRAS_EVENT, onExtras);
    };
  }, []);

  return <canvas ref={ref} aria-hidden="true" className={`pointer-events-none fixed inset-0 h-svh w-screen ${className}`} />;
}

/** EXPERIMENT ONLY: temporary panel to mix the graph extras on the real pages. */
export function GraphExtrasPanel() {
  const [on, setOn] = useState<Set<GraphExtra>>(new Set());
  useEffect(() => {
    const sync = () => setOn(new Set(loadExtras()));
    sync();
    window.addEventListener(EXTRAS_EVENT, sync);
    return () => window.removeEventListener(EXTRAS_EVENT, sync);
  }, []);
  return (
    <div role="group" aria-label="Background experiments" className="meta fixed right-3 bottom-3 z-[70] flex flex-col gap-2 bg-carbon/90 px-3 py-2 text-concrete outline outline-1 outline-line">
      {GRAPH_EXTRAS.map((x) => (
        <button key={x.id} type="button" aria-pressed={on.has(x.id)} onClick={() => toggleExtra(x.id)} className={`text-left ${on.has(x.id) ? "text-signal" : "hover:text-bone"}`}>
          {on.has(x.id) ? "■" : "□"} {x.label}
        </button>
      ))}
    </div>
  );
}
