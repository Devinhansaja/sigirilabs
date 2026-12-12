"use client";

import type { ReactNode } from "react";

/**
 * Text primitives used by scene timelines.
 *
 * `RevealLines` wraps each headline line in an overflow mask; timelines animate
 * the inner `[data-line]` spans from below the mask (`yPercent: 110 → 0`).
 * `MaskText` reveals paragraphs with an upward clip-path wipe.
 * When motion is disabled these render as plain, fully visible text.
 */
export function RevealLines({
  lines,
  as: Tag = "h2",
  className,
  id,
}: {
  lines: ReactNode[];
  as?: "h1" | "h2" | "h3" | "p";
  className?: string;
  id?: string;
}) {
  return (
    <Tag className={className} id={id}>
      {lines.map((line, i) => (
        <span key={i} className="line-mask">
          <span data-line>{line}</span>
        </span>
      ))}
    </Tag>
  );
}

/** Golden hairline that draws itself (scaleX) — a recurring transition motif. */
export function GoldRule({ className }: { className?: string }) {
  return <span data-rule aria-hidden className={`block h-px origin-left bg-gold ${className ?? ""}`} />;
}

type Targets = gsap.TweenTarget;

/** Shared timeline helpers so every scene reveals copy the same way. */
export const reveal = {
  lines(tl: gsap.core.Timeline, targets: Targets, at: number, span = 0.08) {
    tl.fromTo(targets, { yPercent: 110 }, { yPercent: 0, duration: span, stagger: span * 0.35, ease: "power3.out" }, at);
  },
  linesOut(tl: gsap.core.Timeline, targets: Targets, at: number, span = 0.06) {
    tl.to(targets, { yPercent: -110, duration: span, stagger: span * 0.2, ease: "power2.in" }, at);
  },
  mask(tl: gsap.core.Timeline, targets: Targets, at: number, span = 0.08) {
    tl.fromTo(
      targets,
      { clipPath: "inset(100% 0% 0% 0%)", y: 24, autoAlpha: 0 },
      { clipPath: "inset(0% 0% 0% 0%)", y: 0, autoAlpha: 1, duration: span, ease: "power2.out" },
      at,
    );
  },
  fadeUp(tl: gsap.core.Timeline, targets: Targets, at: number, span = 0.06, stagger = 0) {
    tl.fromTo(targets, { y: 24, autoAlpha: 0 }, { y: 0, autoAlpha: 1, duration: span, stagger, ease: "power2.out" }, at);
  },
  fadeOut(tl: gsap.core.Timeline, targets: Targets, at: number, span = 0.05) {
    tl.to(targets, { autoAlpha: 0, y: -20, duration: span, ease: "power1.in" }, at);
  },
  rule(tl: gsap.core.Timeline, targets: Targets, at: number, span = 0.08) {
    tl.fromTo(targets, { scaleX: 0 }, { scaleX: 1, duration: span, ease: "power2.inOut" }, at);
  },
};
