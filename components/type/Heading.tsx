import type { ElementType, ReactNode } from "react";

const sizes = {
  mega: "text-mega display-type",
  display: "text-display display-type",
  heading: "text-heading display-type",
  lead: "text-lead font-medium tracking-tight",
} as const;

/** Typographic scale. Choose `size` for the look and `as` for the document outline. */
export function Heading({
  as: Tag = "h2",
  size = "heading",
  children,
  className = "",
  id,
}: {
  as?: ElementType;
  size?: keyof typeof sizes;
  children: ReactNode;
  className?: string;
  id?: string;
}) {
  return (
    <Tag id={id} className={`${sizes[size]} text-balance ${className}`}>
      {children}
    </Tag>
  );
}
