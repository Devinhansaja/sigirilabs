"use client";

import Link from "next/link";
import { useRef } from "react";
import { ScrollSequence, type ScrollSequenceHandle } from "@/components/engine/ScrollSequence";
import { SceneContainer } from "@/components/engine/SceneContainer";
import { progressTween, useSceneTimeline } from "@/components/engine/useSceneTimeline";
import { reveal } from "@/components/engine/SceneTransition";
import { useEngine } from "@/components/engine/AnimationEngine";
import { timings } from "@/config/animation";
import { stills } from "@/config/assets";
import { courseCategories } from "@/config/courses";
import { SceneCopy, Arrow } from "./SceneCopy";
import { StaticScene } from "./StaticScene";

const body =
  "The greatest minds of the past built extraordinary possibilities with the knowledge of their time. At SIGIRI LABS, we explore how modern technology can shape the possibilities of tomorrow.";

/** Laptop position in the frame (normalized), measured at the first and last frames. */
const LAPTOP = { from: { x: 0.375, y: 0.45 }, to: { x: 0.48, y: 0.47 } };

/** Floating symbols — placed in the empty space around the king, never over him. */
const symbols: { x: number; y: number; content: string; kind: "code" | "chip" | "window" }[] = [
  { x: 0.12, y: 0.24, content: "</>", kind: "chip" },
  { x: 0.18, y: 0.52, content: "fn learn(wisdom) {\n  return future;\n}", kind: "code" },
  { x: 0.13, y: 0.78, content: "01 10 11", kind: "chip" },
  { x: 0.83, y: 0.2, content: "AI", kind: "chip" },
  { x: 0.86, y: 0.47, content: "ui", kind: "window" },
  { x: 0.8, y: 0.76, content: "{ ideas: ∞ }", kind: "chip" },
];

/**
 * SCENE 05 — THE ROYAL INNOVATOR. The king on his throne turns toward the
 * visitor as scroll advances; fine golden lines and small code fragments
 * emerge from the space around his laptop.
 */
export function RoyalInnovationScene() {
  const { reduced, hydrated } = useEngine();
  const track = useRef<HTMLElement>(null);
  const king = useRef<HTMLDivElement>(null);
  const seq = useRef<ScrollSequenceHandle>(null);
  const copy = useRef<HTMLDivElement>(null);
  const cats = useRef<HTMLUListElement>(null);
  const symRefs = useRef<(HTMLDivElement | null)[]>([]);
  const lineRefs = useRef<(SVGLineElement | null)[]>([]);
  const t = timings.innovation;

  useSceneTimeline(
    track,
    ({ tl, isMobile }) => {
      const c = copy.current!;
      const lines = c.querySelectorAll("[data-line]");
      tl.fromTo(
        king.current,
        isMobile ? { autoAlpha: 0, y: "12svh", scale: 0.92 } : { autoAlpha: 0, x: "14vw", scale: 0.9 },
        { autoAlpha: 1, x: 0, y: 0, scale: 1, duration: t.intro.end - t.intro.start, ease: "power2.out" },
        t.intro.start,
      );
      progressTween(tl, t.frames.start, t.frames.end, (p) => {
        seq.current?.setProgress(p);
        // Keep the symbol origin locked to the laptop as the camera moves.
        const lx = LAPTOP.from.x + (LAPTOP.to.x - LAPTOP.from.x) * p;
        const ly = LAPTOP.from.y + (LAPTOP.to.y - LAPTOP.from.y) * p;
        lineRefs.current.forEach((l) => {
          if (!l) return;
          l.setAttribute("x1", String(lx * 100));
          l.setAttribute("y1", String(ly * 100));
        });
      });

      tl.set(c, { autoAlpha: 1 }, t.copy.start - 0.001);
      reveal.fadeUp(tl, c.querySelectorAll("[data-eyebrow]"), t.copy.start, 0.05);
      reveal.lines(tl, lines, t.copy.start + 0.03, 0.08);
      reveal.rule(tl, c.querySelectorAll("[data-rule]"), t.copy.start + 0.1);
      reveal.mask(tl, c.querySelectorAll("[data-body]"), t.copy.start + 0.12, 0.08);
      tl.set(cats.current, { autoAlpha: 1 }, t.copy.start + 0.15);
      reveal.fadeUp(tl, cats.current!.querySelectorAll("li"), t.copy.start + 0.16, 0.05, 0.015);
      reveal.fadeUp(tl, c.querySelectorAll("[data-cta] > *"), t.copy.start + 0.22, 0.05);

      // Symbols emerge from the laptop along fine golden lines.
      if (!isMobile) {
        symbols.forEach((s, i) => {
          const at = t.symbols.start + i * 0.045;
          const line = lineRefs.current[i];
          if (line) tl.fromTo(line, { strokeDashoffset: 1 }, { strokeDashoffset: 0, duration: 0.08, ease: "power1.out" }, at);
          const el = symRefs.current[i];
          if (el) {
            const dx = (LAPTOP.to.x - s.x) * 100;
            const dy = (LAPTOP.to.y - s.y) * 100;
            tl.fromTo(
              el,
              { autoAlpha: 0, scale: 0.4, xPercent: -50, yPercent: -50, left: `${(s.x + dx / 100) * 100}%`, top: `${(s.y + dy / 100) * 100}%` },
              { autoAlpha: 1, scale: 1, left: `${s.x * 100}%`, top: `${s.y * 100}%`, duration: 0.1, ease: "power2.out" },
              at + 0.02,
            );
            // Slow drift afterwards.
            tl.to(el, { y: i % 2 ? -14 : 14, duration: t.symbols.end - at, ease: "sine.inOut" }, at + 0.12);
          }
        });
      }

      // Outro.
      tl.to(king.current, { autoAlpha: 0, x: isMobile ? 0 : "8vw", y: isMobile ? "-20svh" : 0, duration: 0.1, ease: "power1.in" }, t.outro.start);
      reveal.linesOut(tl, lines, t.outro.start, 0.05);
      reveal.fadeOut(tl, [...c.querySelectorAll("[data-eyebrow],[data-body],[data-cta],[data-rule]"), cats.current!], t.outro.start, 0.06);
    },
    hydrated && !reduced,
  );

  const categoryList = (
    <ul ref={cats} aria-label="Example learning areas" className="invisible grid grid-cols-3 gap-x-6 gap-y-1 text-[0.8rem] text-ink">
      {courseCategories.map((c, i) => (
        <li key={c} className="flex items-baseline gap-2 border-t border-line py-1.5">
          <span className="text-[0.6rem] font-semibold tracking-[0.2em] text-gold-deep">{String(i + 1).padStart(2, "0")}</span>
          {c}
        </li>
      ))}
    </ul>
  );

  if (reduced) {
    return (
      <StaticScene
        id="innovation"
        label="Technology and innovation"
        image={stills.king}
        eyebrow="04 / Technology & Innovation"
        title={
          <>
            Timeless Wisdom.
            <br />
            Modern Possibilities.
          </>
        }
      >
        <p className="lede">{body}</p>
        <ul className="mt-6 grid grid-cols-2 gap-2 text-sm">
          {courseCategories.map((c) => (
            <li key={c}>{c}</li>
          ))}
        </ul>
        <p className="mt-3 text-xs text-stone">Example learning areas — subject to confirmation.</p>
      </StaticScene>
    );
  }

  return (
    <SceneContainer
      ref={track}
      id="innovation-track"
      label="Technology and innovation"
      length={t.length}
      overlap={t.overlap}
      anchors={[{ id: "innovation", at: 0.14 }]}
    >
      <div className="blend absolute left-1/2 top-[26%] aspect-video w-[120vw] -translate-x-1/2 -translate-y-1/2 lg:left-[69vw] lg:top-1/2 lg:w-[60vw]">
      <div ref={king} className="invisible absolute inset-0">
        <ScrollSequence
          ref={seq}
          sequence="royal-innovator"
          label="An ancient king on a stone throne working on a laptop, turning toward the viewer as you scroll"
          className="feather h-full w-full"
        />
        <svg aria-hidden className="absolute inset-0 hidden h-full w-full lg:block" viewBox="0 0 100 100" preserveAspectRatio="none">
          {symbols.map((s, i) => (
            <line
              key={i}
              ref={(el) => {
                lineRefs.current[i] = el;
              }}
              x1={LAPTOP.from.x * 100}
              y1={LAPTOP.from.y * 100}
              x2={s.x * 100}
              y2={s.y * 100}
              stroke="#B88C51"
              strokeWidth="0.6"
              strokeOpacity="0.55"
              pathLength={1}
              strokeDasharray="1"
              style={{ strokeDashoffset: 1 }}
              vectorEffect="non-scaling-stroke"
            />
          ))}
        </svg>
        {symbols.map((s, i) => (
          <div
            key={i}
            aria-hidden
            ref={(el) => {
              symRefs.current[i] = el;
            }}
            className="invisible absolute hidden lg:block"
            style={{ left: `${s.x * 100}%`, top: `${s.y * 100}%` }}
          >
            {s.kind === "code" ? (
              <pre className="border border-gold/40 bg-paper/80 px-3 py-2 font-mono text-[0.62rem] leading-relaxed text-maroon backdrop-blur-sm">
                {s.content}
              </pre>
            ) : s.kind === "window" ? (
              <div className="w-24 border border-gold/50 bg-paper/80 backdrop-blur-sm">
                <div className="flex gap-1 border-b border-gold/40 px-1.5 py-1">
                  <span className="h-1 w-1 rounded-full bg-gold" />
                  <span className="h-1 w-1 rounded-full bg-gold/60" />
                  <span className="h-1 w-1 rounded-full bg-gold/30" />
                </div>
                <div className="space-y-1 p-2">
                  <span className="block h-px w-full bg-gold/60" />
                  <span className="block h-px w-2/3 bg-gold/40" />
                  <span className="block h-3 w-1/2 border border-gold/40" />
                </div>
              </div>
            ) : (
              <span className="inline-flex items-center gap-2 border border-gold/50 bg-paper/80 px-2.5 py-1 font-mono text-[0.68rem] tracking-wider text-gold-deep backdrop-blur-sm">
                <span className="h-1 w-1 rotate-45 bg-gold" />
                {s.content}
              </span>
            )}
          </div>
        ))}
      </div>
      </div>

      <div className="absolute inset-0 flex items-end px-6 pb-[5svh] lg:items-center lg:px-[6vw] lg:pb-0">
        <SceneCopy
          ref={copy}
          className="interactive invisible max-w-[40rem] lg:max-w-[40vw]"
          eyebrow="04 / Technology & Innovation"
          lines={["Timeless Wisdom.", <em key="m" className="text-maroon">Modern Possibilities.</em>]}
          body={<p className="hidden sm:block">{body}</p>}
        >
          <Link href="/technology" className="btn btn-ghost">
            Explore Technology <Arrow />
          </Link>
        </SceneCopy>
      </div>
      {/* Example learning areas, set beneath the throne (desktop) */}
      <div className="pointer-events-none absolute bottom-[6svh] right-[9vw] hidden w-[36vw] lg:block">{categoryList}</div>
      <p className="sr-only">
        Example learning areas (subject to confirmation): {courseCategories.join(", ")}.
      </p>
    </SceneContainer>
  );
}
