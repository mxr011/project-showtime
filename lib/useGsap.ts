"use client";

import { useLayoutEffect, useEffect, type DependencyList, type RefObject } from "react";
import gsap from "gsap";
import { prefersReducedMotion } from "./motion";

const useIsoLayoutEffect = typeof window !== "undefined" ? useLayoutEffect : useEffect;

type Setup = (ctx: { reduced: boolean }) => void | (() => void);

/**
 * Scoped GSAP setup. Every tween/ScrollTrigger created inside `setup` is
 * collected in a gsap.context and reverted on unmount or dependency change,
 * so components never leak animations between route changes.
 *
 * `reduced` is true when the user prefers reduced motion; components must
 * then jump to the end state (or skip animation entirely).
 */
export function useGsap(scope: RefObject<Element | null>, setup: Setup, deps: DependencyList = []) {
  useIsoLayoutEffect(() => {
    if (!scope.current) return;
    let cleanup: void | (() => void);
    const ctx = gsap.context(() => {
      cleanup = setup({ reduced: prefersReducedMotion() });
    }, scope);
    return () => {
      if (typeof cleanup === "function") cleanup();
      ctx.revert();
    };
  }, deps);
}
