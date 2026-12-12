"use client";

import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState, useSyncExternalStore, type ReactNode } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import Lenis from "lenis";

if (typeof window !== "undefined") {
  gsap.registerPlugin(ScrollTrigger);
  ScrollTrigger.config({ ignoreMobileResize: true });
}

type EngineState = {
  /** prefers-reduced-motion — cinematic scenes render static alternatives. */
  reduced: boolean;
  /** Low-power heuristics (few cores / low memory / Save-Data) — secondary effects are disabled. */
  lowPower: boolean;
  /** True once the preloader has released the experience. */
  started: boolean;
  setStarted: (v: boolean) => void;
  /** Smoothly scroll to a selector, element or y offset (uses Lenis when active). */
  scrollTo: (target: string | HTMLElement | number, opts?: { offset?: number; immediate?: boolean }) => void;
  /** True after hydration — lets components avoid SSR/client mismatches. */
  hydrated: boolean;
};

const EngineContext = createContext<EngineState | null>(null);

export function useEngine() {
  const ctx = useContext(EngineContext);
  if (!ctx) throw new Error("useEngine must be used inside <AnimationEngine>");
  return ctx;
}

const REDUCED_QUERY = "(prefers-reduced-motion: reduce)";
const subscribeReduced = (cb: () => void) => {
  const mq = window.matchMedia(REDUCED_QUERY);
  mq.addEventListener("change", cb);
  return () => mq.removeEventListener("change", cb);
};
const noopSubscribe = () => () => {};

function detectLowPower() {
  const nav = navigator as Navigator & { deviceMemory?: number; connection?: { saveData?: boolean } };
  return (
    (nav.hardwareConcurrency ?? 8) <= 4 || (nav.deviceMemory ?? 8) <= 4 || Boolean(nav.connection?.saveData)
  );
}

/**
 * Global animation runtime:
 * - registers GSAP + ScrollTrigger once,
 * - runs Lenis smooth scrolling on GSAP's ticker (one RAF loop for everything),
 *   with native touch scrolling preserved (no scroll hijacking on mobile),
 * - exposes reduced-motion / low-power flags to scenes,
 * - refreshes ScrollTrigger after fonts load so pinned measurements are exact.
 */
export function AnimationEngine({ children }: { children: ReactNode }) {
  // External browser state read through useSyncExternalStore: SSR renders the
  // cinematic markup (false), the client corrects it right after hydration.
  const reduced = useSyncExternalStore(subscribeReduced, () => window.matchMedia(REDUCED_QUERY).matches, () => false);
  const lowPower = useSyncExternalStore(noopSubscribe, detectLowPower, () => false);
  const hydrated = useSyncExternalStore(noopSubscribe, () => true, () => false);
  const [started, setStarted] = useState(false);
  const lenisRef = useRef<Lenis | null>(null);

  useEffect(() => {
    if (!hydrated || reduced) return;
    const lenis = new Lenis({
      lerp: 0.12,
      smoothWheel: true,
      syncTouch: false, // keep native momentum scrolling on touch devices
      wheelMultiplier: 0.9,
    });
    lenisRef.current = lenis;
    lenis.on("scroll", ScrollTrigger.update);
    const tick = (time: number) => lenis.raf(time * 1000);
    gsap.ticker.add(tick);
    gsap.ticker.lagSmoothing(0);
    return () => {
      gsap.ticker.remove(tick);
      lenis.destroy();
      lenisRef.current = null;
    };
  }, [hydrated, reduced]);

  useEffect(() => {
    if (!hydrated) return;
    let cancelled = false;
    document.fonts?.ready.then(() => !cancelled && ScrollTrigger.refresh());
    const onLoad = () => ScrollTrigger.refresh();
    window.addEventListener("load", onLoad);
    return () => {
      cancelled = true;
      window.removeEventListener("load", onLoad);
    };
  }, [hydrated]);

  const scrollTo = useCallback<EngineState["scrollTo"]>((target, opts) => {
    const offset = opts?.offset ?? 0;
    const lenis = lenisRef.current;
    if (lenis) {
      lenis.scrollTo(target as never, { offset, immediate: opts?.immediate, duration: opts?.immediate ? 0 : 1.6 });
      return;
    }
    let y: number;
    if (typeof target === "number") y = target;
    else {
      const el = typeof target === "string" ? document.querySelector<HTMLElement>(target) : target;
      if (!el) return;
      y = el.getBoundingClientRect().top + window.scrollY;
    }
    const prefersReduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    window.scrollTo({ top: y + offset, behavior: opts?.immediate || prefersReduced ? "auto" : "smooth" });
  }, []);

  const value = useMemo(
    () => ({ reduced, lowPower, started, setStarted, scrollTo, hydrated }),
    [reduced, lowPower, started, scrollTo, hydrated],
  );

  return <EngineContext.Provider value={value}>{children}</EngineContext.Provider>;
}
