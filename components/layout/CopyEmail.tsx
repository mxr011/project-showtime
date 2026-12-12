"use client";

import { useState } from "react";

/** Copies an address to the clipboard, announcing the result to screen readers. */
export function CopyEmail({ email, className = "" }: { email: string; className?: string }) {
  const [state, setState] = useState<"idle" | "copied" | "failed">("idle");

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(email);
      setState("copied");
    } catch {
      setState("failed");
    }
    window.setTimeout(() => setState("idle"), 2400);
  };

  return (
    <button type="button" onClick={copy} className={`meta link-draw hit-area hidden text-bone [.js_&]:inline-block ${className}`}>
      <span aria-live="polite">{state === "copied" ? "Copied ✓" : state === "failed" ? "Copy failed" : "Copy email"}</span>
    </button>
  );
}
