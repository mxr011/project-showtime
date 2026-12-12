import type { ElementType, ReactNode } from "react";

/** Mono metadata label: the system's restrained voice. */
export function Meta({
  as: Tag = "span",
  children,
  className = "",
  tone = "muted",
  id,
}: {
  as?: ElementType;
  children: ReactNode;
  className?: string;
  tone?: "muted" | "bone" | "signal";
  id?: string;
}) {
  const color = tone === "signal" ? "text-signal" : tone === "bone" ? "text-bone" : "text-concrete";
  return <Tag id={id} className={`meta ${color} ${className}`}>{children}</Tag>;
}
