"use client";

import { useEffect, useRef, useState } from "react";
import { useEngine } from "@/components/engine/AnimationEngine";
import { brand } from "@/config/brand";
import { BrahmiMark } from "@/components/effects/Brahmi";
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
      window.setTimeout(() => setGone(true), reduced ? 0 : 1100);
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

  return (
    <div
      role="progressbar"
      aria-label="Loading SIGIRI LABS"
      aria-valuemin={0}
      aria-valuemax={100}
      aria-valuenow={Math.round(progress * 100)}
      data-preloader
      className={`fixed inset-0 z-[90] grid place-items-center bg-paper transition-[opacity,visibility] duration-1000 ease-[var(--ease-cinema)] ${
        done ? "invisible opacity-0" : "opacity-100"
      }`}
    >
      <div className="flex flex-col items-center px-6 text-center">
        <BrahmiMark className="mb-5 text-[clamp(1.6rem,1.2rem+1.6vw,2.6rem)]" />
        <p className="font-display text-[clamp(2.2rem,1.6rem+3vw,4.4rem)] tracking-[0.18em]">{brand.name}</p>
        <p className="mt-4 text-[0.66rem] font-semibold uppercase tracking-[0.42em] text-stone">{brand.preloaderLine}</p>
        <div className="relative mt-10 h-px w-[min(18rem,60vw)] overflow-hidden bg-line">
          <span
            className="absolute inset-y-0 left-0 bg-gold transition-[width] duration-300 ease-out"
            style={{ width: `${Math.round(progress * 100)}%` }}
          />
        </div>
        <p className="mt-3 font-mono text-[0.62rem] tabular-nums text-stone" aria-hidden>
          {String(Math.round(progress * 100)).padStart(3, "0")}
        </p>
      </div>
    </div>
  );
}
