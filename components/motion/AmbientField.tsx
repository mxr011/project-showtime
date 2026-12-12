"use client";

import { useEffect, useRef } from "react";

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
  for (let i = 0; i < 3; i++) {
    const base = h * (0.3 + i * 0.22);
    const amp = h * (0.09 + 0.03 * Math.sin(t * 0.04 + i));
    const sharp = 4 + 3 * Math.sin(t * 0.03 + i * 2.1);
    c.strokeStyle = `rgba(${BONE},${0.09 - i * 0.02})`;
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
  }

  // Playhead
  const px = Math.round(((t % PLAYHEAD_PERIOD) / PLAYHEAD_PERIOD) * w);
  c.strokeStyle = `rgba(${BONE},0.12)`;
  c.beginPath();
  c.moveTo(px + 0.5, 0);
  c.lineTo(px + 0.5, h);
  c.stroke();
  c.fillStyle = `rgba(${BONE},0.2)`;
  c.fillRect(px - 3, 0, 7, 7);
}

export function AmbientField({ className = "" }: { className?: string }) {
  const ref = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = ref.current;
    const ctx = canvas?.getContext("2d");
    if (!canvas || !ctx) return;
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
    const render = (t: number) => {
      ctx.clearRect(0, 0, w, h);
      draw(ctx, w, h, t);
    };
    const frame = (now: number) => {
      raf = requestAnimationFrame(frame);
      if (!visible || document.hidden || now - last < 33) return; // ~30 fps is plenty for slow motion
      last = now;
      render((Date.now() - T0) / 1000);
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
    };
  }, []);

  return <canvas ref={ref} aria-hidden="true" className={`pointer-events-none fixed inset-0 h-svh w-screen ${className}`} />;
}
