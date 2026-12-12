import { Fragment, type ElementType, type Ref } from "react";

/**
 * Server-rendered text split for typographic motion.
 * Each unit (char or word) sits in an overflow mask so it can rise into view.
 * Screen readers get the plain text once; split spans are aria-hidden.
 * Words never break mid-word. Works with or without JavaScript.
 */
export function SplitText({
  text,
  by = "chars",
  as: Tag = "span",
  className = "",
  id,
  ref,
  ...rest
}: {
  text: string;
  by?: "chars" | "words";
  as?: ElementType;
  className?: string;
  id?: string;
  ref?: Ref<HTMLElement>;
  /** passthrough, e.g. data-* attributes */
  [key: `data-${string}`]: string | undefined;
}) {
  const words = text.split(/\s+/).filter(Boolean);
  return (
    <Tag ref={ref} id={id} className={className} {...rest}>
      <span className="sr-only">{text}</span>
      <span aria-hidden="true">
        {words.map((word, wi) => (
          <Fragment key={wi}>
          <span className="inline-block whitespace-nowrap">
            {by === "words" ? (
              <span className="split-mask">
                <span className="split-unit">{word}</span>
              </span>
            ) : (
              Array.from(word).map((ch, ci) => (
                <span key={ci} className="split-mask">
                  <span className="split-unit">{ch}</span>
                </span>
              ))
            )}
          </span>
          {/* space lives between word boxes; inside an inline-block it would collapse */}
          {wi < words.length - 1 && " "}
          </Fragment>
        ))}
      </span>
    </Tag>
  );
}
