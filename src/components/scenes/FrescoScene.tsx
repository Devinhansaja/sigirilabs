"use client";

import { useRef } from "react";
import { ScrollSequence, type ScrollSequenceHandle } from "@/components/engine/ScrollSequence";
import { SceneContainer } from "@/components/engine/SceneContainer";
import { progressTween, useSceneTimeline } from "@/components/engine/useSceneTimeline";
import { reveal } from "@/components/engine/SceneTransition";
import { useEngine } from "@/components/engine/AnimationEngine";
import { timings } from "@/config/animation";
import { stills } from "@/config/assets";
import { SceneCopy } from "./SceneCopy";
import { StaticScene } from "./StaticScene";

const keywords = [
  { n: "i", word: "Creativity", note: "Imagination as a discipline" },
  { n: "ii", word: "Knowledge", note: "Depth before speed" },
  { n: "iii", word: "Innovation", note: "Ideas made real" },
];

const body =
  "Great innovation begins with curiosity. Inspired by the artistic brilliance and timeless creativity of our heritage, we bring fresh perspectives to education, technology, and the digital world.";

/**
 * SCENE 03 — OUR IDENTITY. The fresco wall enters on the left and turns from a
 * side perspective to face the visitor, frame-by-frame with scroll.
 */
export function FrescoScene() {
  const { reduced, hydrated } = useEngine();
  const track = useRef<HTMLElement>(null);
  const wall = useRef<HTMLDivElement>(null);
  const seq = useRef<ScrollSequenceHandle>(null);
  const copy = useRef<HTMLDivElement>(null);
  const words = useRef<HTMLUListElement>(null);
  const t = timings.identity;

  useSceneTimeline(
    track,
    ({ tl, isMobile }) => {
      const c = copy.current!;
      const lines = c.querySelectorAll("[data-line]");
      // Enter from the left while the rock leaves to the right (overlapping scenes).
      tl.fromTo(
        wall.current,
        isMobile ? { y: "30svh", autoAlpha: 0, scale: 0.9 } : { x: "-38vw", autoAlpha: 0, scale: 0.86, rotateY: 8 },
        { x: 0, y: 0, autoAlpha: 1, scale: 1, rotateY: 0, duration: t.intro.end - t.intro.start, ease: "power2.out" },
        t.intro.start,
      );
      progressTween(tl, t.frames.start, t.frames.end, (p) => seq.current?.setProgress(p));

      tl.set(c, { autoAlpha: 1 }, t.copy.start - 0.001);
      reveal.fadeUp(tl, c.querySelectorAll("[data-eyebrow]"), t.copy.start, 0.05);
      reveal.lines(tl, lines, t.copy.start + 0.03, 0.08);
      reveal.rule(tl, c.querySelectorAll("[data-rule]"), t.copy.start + 0.1);
      reveal.mask(tl, c.querySelectorAll("[data-body]"), t.copy.start + 0.13, 0.08);

      const items = words.current!.querySelectorAll("li");
      tl.set(words.current, { autoAlpha: 1 }, t.keywords.start - 0.001);
      items.forEach((li, i) => {
        const at = t.keywords.start + i * 0.06;
        reveal.rule(tl, li.querySelectorAll("[data-kw-rule]"), at, 0.06);
        tl.fromTo(li.querySelectorAll("[data-kw]"), { yPercent: 110 }, { yPercent: 0, duration: 0.06, ease: "power3.out" }, at + 0.01);
        tl.fromTo(li.querySelectorAll("[data-kw-note]"), { autoAlpha: 0 }, { autoAlpha: 1, duration: 0.05 }, at + 0.04);
      });

      // Outro.
      tl.to(wall.current, isMobile ? { y: "-30svh", autoAlpha: 0, duration: 0.1 } : { x: "-30vw", autoAlpha: 0, scale: 0.94, duration: 0.11, ease: "power1.in" }, t.outro.start);
      reveal.linesOut(tl, lines, t.outro.start, 0.05);
      reveal.fadeOut(tl, [...c.querySelectorAll("[data-eyebrow],[data-body],[data-rule]"), words.current!], t.outro.start, 0.06);
    },
    hydrated && !reduced,
  );

  if (reduced) {
    return (
      <StaticScene
        id="identity"
        label="Our Identity"
        image={stills.frescoes}
        imageSide="left"
        eyebrow="02 / Our Identity"
        title={
          <>
            Rooted in Heritage.
            <br />
            Driven by Imagination.
          </>
        }
      >
        <p className="lede">{body}</p>
        <ul className="mt-8 flex gap-8 font-display text-2xl">
          {keywords.map((k) => (
            <li key={k.word}>{k.word}</li>
          ))}
        </ul>
      </StaticScene>
    );
  }

  return (
    <SceneContainer
      ref={track}
      id="identity-track"
      label="Our Identity"
      length={t.length}
      overlap={t.overlap}
      anchors={[{ id: "identity", at: 0.16 }]}
    >
      <div className="absolute inset-0 grain opacity-60" aria-hidden />
      <div
        className="blend absolute left-1/2 top-[calc(var(--nav-h)+28vw)] aspect-video w-[100vw] -translate-x-1/2 -translate-y-1/2 lg:left-[29vw] lg:top-1/2 lg:w-[62vw]"
        style={{ perspective: 1200 }}
      >
      <div ref={wall} className="invisible absolute inset-0">
        <ScrollSequence
          ref={seq}
          sequence="frescoes"
          label="A fragment of the Sigiriya fresco wall turning to face the viewer"
          className="feather h-full w-full"
        />
      </div>
      </div>

      <div className="absolute inset-0 flex items-end px-6 pb-[6svh] lg:items-center lg:justify-end lg:px-[6vw] lg:pb-0">
        <div className="w-full max-w-[36rem] lg:w-[36vw]">
          <SceneCopy
            ref={copy}
            className="invisible"
            eyebrow="02 / Our Identity"
            lines={["Rooted in Heritage.", <em key="d" className="text-terracotta">Driven by Imagination.</em>]}
            body={<p>{body}</p>}
          />
          <ul ref={words} className="invisible mt-8 grid grid-cols-3 gap-4 lg:mt-12 lg:gap-6" aria-label="Our values">
            {keywords.map((k) => (
              <li key={k.word}>
                <span data-kw-rule aria-hidden className="mb-3 block h-px origin-left bg-gold" />
                <span className="text-[0.62rem] font-semibold tracking-[0.3em] text-stone">{k.n.toUpperCase()}</span>
                <span className="line-mask">
                  <span data-kw className="font-display text-[clamp(1.4rem,1rem+1.2vw,2.2rem)] text-ink">
                    {k.word}
                  </span>
                </span>
                <span data-kw-note className="mt-1 hidden text-xs text-stone sm:block">
                  {k.note}
                </span>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </SceneContainer>
  );
}
