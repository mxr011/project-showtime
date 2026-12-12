"use client";

import { useEffect, useRef, useState } from "react";

/**
 * PROTOTYPE: a slow, living background drawn on one canvas.
 * Every frame is a pure function of the clock, so several instances (one behind the page,
 * one inside the homepage curtain layer) always show the same picture and line up.
 * Reduced motion: one still frame. Hidden tab / off screen: no drawing.
 */

export type FieldVariant = "paths" | "graph" | "dots" | "off";
export const FIELD_VARIANTS: FieldVariant[] = ["paths", "graph", "dots", "off"];
const KEY = "ambient-field";
const EVENT = "ambient-field-change";

export function readVariant(): FieldVariant {
  if (typeof window === "undefined") return "paths";
  const q = new URLSearchParams(window.location.search).get("bg");
  if (q && (FIELD_VARIANTS as string[]).includes(q)) {
    localStorage.setItem(KEY, q);
    return q as FieldVariant;
  }
  const s = localStorage.getItem(KEY);
  return s && (FIELD_VARIANTS as string[]).includes(s) ? (s as FieldVariant) : "paths";
}

export function setVariant(v: FieldVariant) {
  localStorage.setItem(KEY, v);
  window.dispatchEvent(new Event(EVENT));
}

const BONE = "234,232,226";
const T0 = 1_700_000_000_000; // shared epoch so instances agree

// ---------- drawing ----------

type Ctx = CanvasRenderingContext2D;

/** A: motion paths with keyframes, like an After Effects position path. */
function drawPaths(c: Ctx, w: number, h: number, t: number) {
  const n = 5;
  for (let i = 0; i < n; i++) {
    const s = i * 1.7;
    const y0 = h * (0.12 + (i / (n - 1)) * 0.76);
    const amp = h * 0.12;
    const p0 = { x: -w * 0.05, y: y0 + Math.sin(t * 0.05 + s) * amp };
    const p1 = { x: w * 0.3, y: y0 + Math.sin(t * 0.07 + s * 2) * amp * 1.6 };
    const p2 = { x: w * 0.7, y: y0 + Math.cos(t * 0.06 + s * 1.3) * amp * 1.6 };
    const p3 = { x: w * 1.05, y: y0 + Math.cos(t * 0.045 + s) * amp };
    const at = (u: number) => {
      const v = 1 - u;
      return {
        x: v * v * v * p0.x + 3 * v * v * u * p1.x + 3 * v * u * u * p2.x + u * u * u * p3.x,
        y: v * v * v * p0.y + 3 * v * v * u * p1.y + 3 * v * u * u * p2.y + u * u * u * p3.y,
      };
    };
    // path: dotted, as AE draws it
    c.fillStyle = `rgba(${BONE},0.14)`;
    for (let k = 0; k <= 160; k++) {
      const p = at(k / 160);
      c.fillRect(p.x, p.y, 1.2, 1.2);
    }
    // keyframes: small hollow squares rotated 45deg
    c.strokeStyle = `rgba(${BONE},0.2)`;
    c.lineWidth = 1;
    for (const u of [0.2, 0.45, 0.7, 0.92]) {
      const p = at(u);
      c.save();
      c.translate(p.x, p.y);
      c.rotate(Math.PI / 4);
      c.strokeRect(-3, -3, 6, 6);
      c.restore();
    }
    // the layer travelling along its path with ease in-out
    const cycle = 26 + i * 4;
    const raw = ((t + i * 7) % cycle) / cycle;
    const e = raw < 0.5 ? 4 * raw ** 3 : 1 - (-2 * raw + 2) ** 3 / 2;
    const p = at(e);
    c.fillStyle = `rgba(${BONE},0.4)`;
    c.beginPath();
    c.arc(p.x, p.y, 2.2, 0, Math.PI * 2);
    c.fill();
  }
}

/** B: graph editor: a faint value grid, speed curves breathing, a playhead sweeping. */
function drawGraph(c: Ctx, w: number, h: number, t: number) {
  const step = Math.max(64, Math.round(w / 18));
  c.strokeStyle = `rgba(${BONE},0.035)`;
  c.lineWidth = 1;
  c.beginPath();
  for (let x = (w % step) / 2; x < w; x += step) { c.moveTo(Math.round(x) + 0.5, 0); c.lineTo(Math.round(x) + 0.5, h); }
  for (let y = (h % step) / 2; y < h; y += step) { c.moveTo(0, Math.round(y) + 0.5); c.lineTo(w, Math.round(y) + 0.5); }
  c.stroke();

  const curves = 3;
  for (let i = 0; i < curves; i++) {
    const base = h * (0.3 + i * 0.22);
    const amp = h * (0.09 + 0.03 * Math.sin(t * 0.04 + i));
    const sharp = 4 + 3 * Math.sin(t * 0.03 + i * 2.1);
    c.strokeStyle = `rgba(${BONE},${0.09 - i * 0.02})`;
    c.lineWidth = 1.25;
    c.beginPath();
    for (let x = 0; x <= w; x += 6) {
      const u = (x / w) * 2 + t * 0.012 + i * 0.37;
      const f = u - Math.floor(u); // one ease bell per segment
      const bell = Math.pow(Math.sin(Math.PI * f), sharp);
      const y = base - bell * amp;
      if (x === 0) c.moveTo(x, y); else c.lineTo(x, y);
    }
    c.stroke();
  }
  // playhead
  const period = 48;
  const px = ((t % period) / period) * w;
  c.strokeStyle = `rgba(${BONE},0.12)`;
  c.beginPath();
  c.moveTo(Math.round(px) + 0.5, 0);
  c.lineTo(Math.round(px) + 0.5, h);
  c.stroke();
  c.fillStyle = `rgba(${BONE},0.2)`;
  c.fillRect(Math.round(px) - 3, 0, 7, 7);
}

/** C: a dot matrix that drifts in slow, overlapping waves, like fabric in a light wind. */
function drawDots(c: Ctx, w: number, h: number, t: number) {
  const gap = w < 700 ? 26 : 34;
  const B = 8;
  const buckets: number[][] = Array.from({ length: B }, () => []);
  for (let y = gap / 2; y < h + gap; y += gap) {
    const wy = Math.sin(y * 0.008 - t * 0.17);
    const dx = Math.cos(y * 0.01 + t * 0.15) * 4;
    for (let x = gap / 2; x < w + gap; x += gap) {
      const a = Math.sin(x * 0.006 + t * 0.21) + wy + Math.sin((x + y) * 0.004 + t * 0.11);
      const k = Math.min(B - 1, Math.floor(((a + 3) / 6) * B));
      buckets[k].push(x + dx, y + a * 3);
    }
  }
  for (let k = 0; k < B; k++) {
    const r = 0.9 + (k / (B - 1)) * 1.1;
    c.fillStyle = `rgba(${BONE},${(0.07 + (k / (B - 1)) * 0.22).toFixed(3)})`;
    const p = buckets[k];
    for (let i = 0; i < p.length; i += 2) c.fillRect(p[i] - r / 2, p[i + 1] - r / 2, r, r);
  }
}

const DRAW: Record<Exclude<FieldVariant, "off">, (c: Ctx, w: number, h: number, t: number) => void> = {
  paths: drawPaths,
  graph: drawGraph,
  dots: drawDots,
};

// ---------- component ----------

export function AmbientField({ className = "" }: { className?: string }) {
  const ref = useRef<HTMLCanvasElement>(null);
  const [variant, setV] = useState<FieldVariant>("off");

  useEffect(() => {
    const sync = () => setV(readVariant());
    sync();
    window.addEventListener(EVENT, sync);
    return () => window.removeEventListener(EVENT, sync);
  }, []);

  useEffect(() => {
    const canvas = ref.current;
    if (!canvas || variant === "off") return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;
    const draw = DRAW[variant];
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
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
    const frame = (now: number) => {
      raf = requestAnimationFrame(frame);
      if (!visible || document.hidden || now - last < 33) return; // ~30 fps is plenty for slow motion
      last = now;
      ctx.clearRect(0, 0, w, h);
      draw(ctx, w, h, (Date.now() - T0) / 1000);
    };
    const still = () => { ctx.clearRect(0, 0, w, h); draw(ctx, w, h, 40); };

    size();
    const io = new IntersectionObserver(([e]) => { visible = e.isIntersecting; });
    io.observe(canvas.parentElement ?? canvas);
    const onResize = () => { size(); if (reduced) still(); };
    window.addEventListener("resize", onResize);
    if (reduced) still(); else raf = requestAnimationFrame(frame);
    return () => { cancelAnimationFrame(raf); io.disconnect(); window.removeEventListener("resize", onResize); };
  }, [variant]);

  if (variant === "off") return null;
  return <canvas ref={ref} aria-hidden="true" className={`pointer-events-none fixed inset-0 h-svh w-screen ${className}`} />;
}

/** PROTOTYPE ONLY: small switcher so variants can be compared on the real pages. */
export function AmbientSwitcher() {
  const [v, setV] = useState<FieldVariant>("off");
  useEffect(() => {
    const sync = () => setV(readVariant());
    sync();
    window.addEventListener(EVENT, sync);
    return () => window.removeEventListener(EVENT, sync);
  }, []);
  const labels: Record<FieldVariant, string> = { paths: "A Paths", graph: "B Graph", dots: "C Dots", off: "Off" };
  return (
    <div role="group" aria-label="Background prototype" className="meta fixed bottom-3 left-3 z-[70] flex gap-3 bg-carbon/90 px-3 py-2 text-concrete outline outline-1 outline-line">
      {FIELD_VARIANTS.map((f) => (
        <button key={f} type="button" onClick={() => setVariant(f)} aria-pressed={v === f} className={v === f ? "text-signal" : "hover:text-bone"}>
          {labels[f]}
        </button>
      ))}
    </div>
  );
}
