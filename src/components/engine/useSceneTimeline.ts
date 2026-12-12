"use client";

import { useLayoutEffect, useEffect, type RefObject } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";

const useIsoLayoutEffect = typeof window !== "undefined" ? useLayoutEffect : useEffect;

export type SceneBuildContext = {
  tl: gsap.core.Timeline;
  isMobile: boolean;
  q: (selector: string) => Element[];
};

/**
 * Creates a scroll-scrubbed GSAP timeline for a scene track.
 *
 * The timeline is normalized to a duration of exactly 1, so every position in
 * it equals the scene's scroll progress (0 = stage pinned, 1 = stage released).
 * `scrub: true` keeps the playhead locked to the scroll position: scrolling
 * down plays forward, scrolling up reverses, stopping stops — no inertia of
 * its own and no autoplay.
 *
 * Desktop and mobile variants are built through gsap.matchMedia and are fully
 * reverted (tweens, inline styles and ScrollTriggers) on unmount or breakpoint change.
 */
export function useSceneTimeline(
  trackRef: RefObject<HTMLElement | null>,
  build: (ctx: SceneBuildContext) => void | (() => void),
  enabled: boolean,
  deps: unknown[] = [],
) {
  useIsoLayoutEffect(() => {
    const track = trackRef.current;
    if (!enabled || !track) return;
    const mm = gsap.matchMedia();
    mm.add({ isMobile: "(max-width: 1023px)", isDesktop: "(min-width: 1024px)" }, (ctx) => {
      const isMobile = Boolean(ctx.conditions?.isMobile);
      const tl = gsap.timeline({
        defaults: { ease: "none" },
        scrollTrigger: {
          trigger: track,
          start: "top top",
          end: "bottom bottom",
          // Desktop: Lenis already smooths the wheel, so lock to scroll exactly.
          // Touch: native scrolling is steppy, so ease the playhead in over a short
          // 0.35s catch-up — still scrubbed both ways, never autoplayed.
          scrub: isMobile ? 0.35 : true,
          invalidateOnRefresh: true,
        },
      });
      const q = gsap.utils.selector(track);
      const cleanup = build({ tl, isMobile, q });
      // Lock the total duration to 1 so positions === progress.
      tl.set({}, {}, 1);
      return () => {
        if (typeof cleanup === "function") cleanup();
      };
    });
    const id = requestAnimationFrame(() => ScrollTrigger.refresh());
    return () => {
      cancelAnimationFrame(id);
      mm.revert();
    };
  }, [enabled, ...deps]);
}

/** A proxy tween that reports eased-free progress (0–1) across [start, end] of the timeline. */
export function progressTween(
  tl: gsap.core.Timeline,
  start: number,
  end: number,
  onProgress: (p: number) => void,
) {
  const proxy = { p: 0 };
  tl.fromTo(
    proxy,
    { p: 0 },
    {
      p: 1,
      duration: end - start,
      ease: "none",
      immediateRender: false,
      onUpdate: () => onProgress(proxy.p),
    },
    start,
  );
  // Ensure the initial state is applied before any scroll happens.
  onProgress(0);
}
