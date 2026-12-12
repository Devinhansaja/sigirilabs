"use client";

import { useEffect, useRef, useState } from "react";
import { useEngine } from "@/components/engine/AnimationEngine";
import { brand } from "@/config/brand";
import { BRAHMI_SIGIRI } from "@/components/effects/Brahmi";
import { timings } from "@/config/animation";
import { chooseSize, gateBoxWidth, getLoader } from "@/lib/sequence-loader";

/**
 * Cinematic preloader. The golden line reflects REAL loading progress of the
 * assets the opening scene needs (a coarse set of Lion Gate frames + the first
 * rock frame + fonts). Everything else streams in the background later.
 * No artificial delay; a safety timeout releases the page if the network stalls,
 * and the scenes then fall back to video / posters on their own.
 */
export function Preloader() {
  const { reduced, hydrated, setStarted } = useEngine();
  const [progress, setProgress] = useState(0);
  const [done, setDone] = useState(false);
  const [gone, setGone] = useState(false);
  const finished = useRef(false);

  useEffect(() => {
    if (!hydrated) return;
    const finish = () => {
      if (finished.current) return;
      finished.current = true;
      setProgress(1);
      setDone(true);
      setStarted(true);
      window.setTimeout(() => setGone(true), reduced ? 0 : 1500);
    };
    if (reduced) {
      finish();
      return;
    }

    // Respect a mid-page reload: no need to block on the gate if the visitor is further down.
    const [from, to] = timings.prologue.gateFrames;
    const gate = getLoader("lion-gate", chooseSize(gateBoxWidth()));
    const needed: number[] = [];
    for (let i = from; i <= to; i += 12) needed.push(i);
    needed.push(to);
    gate.requestCoarse(from, to, 12);

    const rockPoster = new Image();
    let rockReady = false;
    rockPoster.onload = rockPoster.onerror = () => (rockReady = true);
    rockPoster.src = "/sequences/sigiriya-rotation/poster.webp";
    let fontsReady = false;
    (document.fonts?.ready ?? Promise.resolve()).then(() => (fontsReady = true));

    let raf = 0;
    const tick = () => {
      const p = gate.readiness(needed) * 0.85 + (rockReady ? 0.1 : 0) + (fontsReady ? 0.05 : 0);
      setProgress(p);
      if (p >= 0.999) finish();
      else raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    const safety = window.setTimeout(finish, 15000);
    return () => {
      cancelAnimationFrame(raf);
      window.clearTimeout(safety);
    };
  }, [hydrated, reduced, setStarted]);

  if (gone) return null;

  const pct = Math.round(progress * 100);
  const letters = Array.from(brand.name);
  const lit = Math.floor(progress * (letters.length + 1));

  return (
    <div
      role="progressbar"
      aria-label="Loading SIGIRI LABS"
      aria-valuemin={0}
      aria-valuemax={100}
      aria-valuenow={pct}
      data-preloader
      className={`fixed inset-0 z-[90] overflow-hidden ${done ? "pointer-events-none" : ""}`}
    >
      {/* Two stone doors: the screen splits top / bottom when loading ends. */}
      <span aria-hidden className={`preloader-door top-0 ${done ? "-translate-y-full" : ""}`} />
      <span aria-hidden className={`preloader-door bottom-0 ${done ? "translate-y-full" : ""}`} />

      <div
        className={`relative grid h-full grid-rows-[1fr_auto_1fr] px-6 transition-opacity duration-500 ${done ? "opacity-0" : "opacity-100"}`}
      >
        {/* frame corners */}
        <span aria-hidden className="preloader-frame" />

        <p className="self-end pb-10 text-center text-[0.6rem] font-semibold uppercase tracking-[0.5em] text-stone">
          {brand.preloaderLine}
        </p>

        <div className="flex flex-col items-center text-center">
          {/* The Brahmi name is carved in: outline first, then filled from the base up with real progress. */}
          <div className="relative text-[clamp(3.2rem,2rem+6vw,7.5rem)] leading-none" lang="sa-Brah" aria-hidden>
            <span className="brahmi-outline block">{BRAHMI_SIGIRI}</span>
            <span
              className="absolute inset-0 block font-[family-name:var(--font-brahmi)] tracking-[0.18em] text-ink transition-[clip-path] duration-300 ease-out"
              style={{ clipPath: `inset(${100 - pct}% 0 0 0)` }}
            >
              {BRAHMI_SIGIRI}
            </span>
          </div>

          <p className="mt-8 font-display text-[clamp(1.3rem,1rem+1.4vw,2.2rem)] tracking-[0.32em]" aria-hidden>
            {letters.map((ch, i) => (
              <span
                key={i}
                className="inline-block transition-[opacity,transform,filter] duration-700 ease-[var(--ease-cinema)]"
                style={i < lit ? { opacity: 1, transform: "none", filter: "none" } : { opacity: 0.08, transform: "translateY(0.25em)", filter: "blur(3px)" }}
              >
                {ch === " " ? "\u00a0" : ch}
              </span>
            ))}
          </p>
          <span className="sr-only">{brand.name}</span>
        </div>

        <div className="flex items-start justify-center gap-4 pt-10">
          <span aria-hidden className="mt-[0.4rem] h-1.5 w-1.5 rotate-45 bg-red" />
          <div className="w-[min(16rem,56vw)]">
            <div className="relative h-px bg-line">
              <span className="absolute inset-y-0 left-0 bg-red transition-[width] duration-300 ease-out" style={{ width: `${pct}%` }} />
              <span
                aria-hidden
                className="absolute top-1/2 h-2 w-px -translate-y-1/2 bg-red transition-[left] duration-300 ease-out"
                style={{ left: `${pct}%` }}
              />
            </div>
            <p className="mt-3 flex justify-between font-mono text-[0.6rem] tabular-nums text-stone" aria-hidden>
              <span>{String(pct).padStart(3, "0")}</span>
              <span>100</span>
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
