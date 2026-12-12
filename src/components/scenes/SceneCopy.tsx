"use client";

import { forwardRef, type ReactNode } from "react";
import { RevealLines, GoldRule } from "@/components/engine/SceneTransition";

type Props = {
  eyebrow: string;
  lines: ReactNode[];
  body?: ReactNode;
  children?: ReactNode;
  className?: string;
  headingId?: string;
  as?: "h1" | "h2";
  align?: "left" | "center";
};

/**
 * Editorial copy block used by every scene: eyebrow, line-masked serif headline,
 * golden rule, supporting paragraph and CTAs. Elements carry data attributes the
 * scene timelines target ([data-eyebrow], [data-line], [data-rule], [data-body], [data-cta]).
 */
export const SceneCopy = forwardRef<HTMLDivElement, Props>(function SceneCopy(
  { eyebrow, lines, body, children, className, headingId, as = "h2", align = "left" },
  ref,
) {
  return (
    <div ref={ref} className={`scene-copy ${align === "center" ? "text-center" : ""} ${className ?? ""}`}>
      <p data-eyebrow className="eyebrow mb-6">
        {eyebrow}
      </p>
      <RevealLines
        as={as}
        id={headingId}
        lines={lines}
        className="font-display text-[clamp(2.6rem,1.6rem+4.2vw,5.6rem)] text-ink"
      />
      <GoldRule className={`mt-8 w-24 ${align === "center" ? "mx-auto origin-center" : ""}`} />
      {body ? (
        <div data-body className="lede mt-8 max-w-[34rem]" style={align === "center" ? { marginInline: "auto" } : undefined}>
          {body}
        </div>
      ) : null}
      {children ? (
        <div data-cta className={`mt-10 flex flex-wrap gap-3 ${align === "center" ? "justify-center" : ""}`}>
          {children}
        </div>
      ) : null}
    </div>
  );
});

export function Arrow() {
  return (
    <svg className="arrow" width="18" height="10" viewBox="0 0 18 10" fill="none" aria-hidden>
      <path d="M0 5h16M12 1l4 4-4 4" stroke="currentColor" strokeWidth="1.2" />
    </svg>
  );
}
