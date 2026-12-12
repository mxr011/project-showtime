"use client";

import { useRef, type ReactNode } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useGsap } from "@/lib/useGsap";
import { duration, ease } from "@/lib/motion";

gsap.registerPlugin(ScrollTrigger);

const HANDLES = ["0% 0%", "50% 0%", "100% 0%", "100% 50%", "100% 100%", "50% 100%", "0% 100%", "0% 50%"];

/**
 * Media wipe: the frame opens upward from the bottom edge while its content
 * settles from a slight zoom, like a cut into the shot. Visible without JS.
 *
 * `draw`: instead, the frame is drawn like a rectangle dragged out in a design tool:
 * a selection outline with handles and a live size readout grows from the top-left corner,
 * the work fills it and settles, then the selection lets go.
 */
export function ClipReveal({ children, className = "", draw = false }: { children: ReactNode; className?: string; draw?: boolean }) {
  const ref = useRef<HTMLDivElement>(null);
  const boxRef = useRef<HTMLDivElement>(null);
  const sizeRef = useRef<HTMLSpanElement>(null);

  useGsap(ref, ({ reduced }) => {
    if (reduced) return;
    const el = ref.current!;
    const inner = el.firstElementChild;
    const tl = gsap.timeline({ scrollTrigger: { trigger: el, start: "top 88%", once: true } });

    if (!draw || !boxRef.current) {
      tl.fromTo(el, { clipPath: "inset(100% 0% 0% 0%)" }, { clipPath: "inset(0% 0% 0% 0%)", duration: duration.cinematic, ease: ease.inOut });
      if (inner) tl.fromTo(inner, { scale: 1.18 }, { scale: 1, duration: duration.cinematic * 1.2, ease: ease.out }, 0);
      return;
    }

    const box = boxRef.current;
    const size = sizeRef.current;
    const w = el.offsetWidth;
    const h = el.offsetHeight;
    const p = { v: 0 };
    const dragTime = 1.1;
    tl.set(box.parentElement, { autoAlpha: 1 }, 0);
    tl.fromTo(
      p,
      { v: 0 },
      {
        v: 1,
        duration: dragTime,
        ease: "power3.inOut",
        onUpdate: () => {
          const x = p.v;
          // the frame follows the cursor a touch ahead on x, like a hand dragging
          const wx = Math.min(1, x * 1.06);
          el.style.clipPath = `inset(0% ${(1 - wx) * 100}% ${(1 - x) * 100}% 0%)`;
          box.style.width = `${wx * 100}%`;
          box.style.height = `${x * 100}%`;
          if (size) size.textContent = `${Math.round(w * wx)} × ${Math.round(h * x)}`;
        },
      },
      0,
    );
    if (inner) tl.fromTo(inner, { scale: 1.08, autoAlpha: 0.35 }, { scale: 1, autoAlpha: 1, duration: duration.cinematic, ease: ease.out }, 0.25);
    tl.to(box.parentElement, { autoAlpha: 0, duration: duration.slow, ease: ease.soft }, dragTime + 0.35);
    tl.set(el, { clearProps: "clipPath" });
  });

  return (
    <div ref={ref} className={`relative overflow-hidden ${className}`}>
      <div className="relative h-full w-full">{children}</div>
      {draw && (
        <div aria-hidden="true" className="pointer-events-none invisible absolute inset-0 z-[3]">
          <div ref={boxRef} className="absolute top-0 left-0 h-0 w-0 outline outline-1 -outline-offset-1 outline-signal">
            {HANDLES.map((pos) => {
              const [x, y] = pos.split(" ");
              return (
                <span
                  key={pos}
                  className="absolute size-[7px] border border-signal bg-carbon"
                  style={{ left: `clamp(0px, calc(${x} - 3.5px), calc(100% - 7px))`, top: `clamp(0px, calc(${y} - 3.5px), calc(100% - 7px))` }}
                />
              );
            })}
            <span ref={sizeRef} className="meta absolute right-2 bottom-2 bg-signal px-1.5 py-0.5 whitespace-nowrap text-carbon" />
          </div>
        </div>
      )}
    </div>
  );
}
