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

const tactics = [
  { n: "i", word: "Scout", note: "We study your market and your rivals first" },
  { n: "ii", word: "Strike", note: "Creative and ads made to win the scroll" },
  { n: "iii", word: "Hold", note: "Optimise, retarget, repeat" },
];

const body =
  "Every feed is a battlefield. While others post and hope, we plan the campaign — sharp strategy, bold creative and data-tuned ads that win the attention your rivals are fighting for.";

/**
 * SCENE 04 — OUTPLAY THE COMPETITION. The warrior in red (our accent colour)
 * fights through an armoured army, scrubbed frame by frame with scroll; the
 * battle ends as a small diorama. AI-rendered clip, not real footage.
 */
export function WarriorsScene() {
  const { reduced, hydrated } = useEngine();
  const track = useRef<HTMLElement>(null);
  const field = useRef<HTMLDivElement>(null);
  const seq = useRef<ScrollSequenceHandle>(null);
  const copy = useRef<HTMLDivElement>(null);
  const list = useRef<HTMLUListElement>(null);
  const t = timings.battle;

  useSceneTimeline(
    track,
    ({ tl, isMobile }) => {
      const c = copy.current!;
      const lines = c.querySelectorAll("[data-line]");
      // The army charges in from the right as the summit leaves.
      tl.fromTo(
        field.current,
        isMobile ? { y: "30svh", autoAlpha: 0, scale: 0.9 } : { x: "34vw", autoAlpha: 0, scale: 0.86 },
        { x: 0, y: 0, autoAlpha: 1, scale: 1, duration: t.intro.end - t.intro.start, ease: "power2.out" },
        t.intro.start,
      );
      progressTween(tl, t.frames.start, t.frames.end, (p) => seq.current?.setProgress(p));

      tl.set(c, { autoAlpha: 1 }, t.copy.start - 0.001);
      reveal.fadeUp(tl, c.querySelectorAll("[data-eyebrow]"), t.copy.start, 0.05);
      reveal.lines(tl, lines, t.copy.start + 0.03, 0.08);
      reveal.rule(tl, c.querySelectorAll("[data-rule]"), t.copy.start + 0.1);
      reveal.mask(tl, c.querySelectorAll("[data-body]"), t.copy.start + 0.13, 0.08);

      const items = list.current!.querySelectorAll("li");
      tl.set(list.current, { autoAlpha: 1 }, t.tactics.start - 0.001);
      items.forEach((li, i) => {
        const at = t.tactics.start + i * 0.06;
        reveal.rule(tl, li.querySelectorAll("[data-kw-rule]"), at, 0.06);
        tl.fromTo(li.querySelectorAll("[data-kw]"), { yPercent: 110 }, { yPercent: 0, duration: 0.06, ease: "power3.out" }, at + 0.01);
        tl.fromTo(li.querySelectorAll("[data-kw-note]"), { autoAlpha: 0 }, { autoAlpha: 1, duration: 0.05 }, at + 0.04);
      });

      tl.to(
        field.current,
        isMobile ? { y: "-30svh", autoAlpha: 0, duration: 0.1 } : { x: "30vw", autoAlpha: 0, scale: 0.94, duration: 0.11, ease: "power1.in" },
        t.outro.start,
      );
      reveal.linesOut(tl, lines, t.outro.start, 0.05);
      reveal.fadeOut(tl, [...c.querySelectorAll("[data-eyebrow],[data-body],[data-rule]"), list.current!], t.outro.start, 0.06);
    },
    hydrated && !reduced,
  );

  const title = ["Others Compete.", <em key="w" className="text-terracotta">We Conquer.</em>];

  if (reduced) {
    return (
      <StaticScene
        id="battle"
        label="Outplay the competition"
        image={stills.battle}
        eyebrow="04 / Outplay the Competition"
        title={
          <>
            Others Compete.
            <br />
            <em className="text-terracotta">We Conquer.</em>
          </>
        }
      >
        <p className="lede">{body}</p>
        <ul className="mt-8 flex gap-8 font-display text-2xl">
          {tactics.map((k) => (
            <li key={k.word}>{k.word}</li>
          ))}
        </ul>
      </StaticScene>
    );
  }

  return (
    <SceneContainer
      ref={track}
      id="battle-track"
      label="Outplay the competition"
      length={t.length}
      overlap={t.overlap}
      anchors={[{ id: "battle", at: 0.16 }]}
    >
      <div className="m-shrink blend absolute left-1/2 top-[calc(var(--nav-h)+29vw)] aspect-video w-[112vw] -translate-x-1/2 -translate-y-1/2 lg:left-[70vw] lg:top-[54%] lg:w-[54vw]">
        <div ref={field} className="invisible absolute inset-0">
          <ScrollSequence
            ref={seq}
            sequence="warriors"
            label="A warrior in red fighting through armoured soldiers and war elephants (AI-rendered animation)"
            className="feather h-full w-full"
          />
        </div>
      </div>

      <div className="absolute inset-0 flex items-end px-6 pb-[6svh] lg:items-center lg:justify-start lg:px-[6vw] lg:pb-0">
        <div className="w-full max-w-[36rem] lg:w-[36vw]">
          <SceneCopy ref={copy} className="invisible" eyebrow="04 / Outplay the Competition" lines={title} body={<p>{body}</p>} />
          <ul ref={list} className="invisible mt-8 grid grid-cols-3 gap-4 lg:mt-12 lg:gap-6" aria-label="How we win">
            {tactics.map((k) => (
              <li key={k.word}>
                <span data-kw-rule aria-hidden className="mb-3 block h-px origin-left bg-red" />
                <span className="text-[0.62rem] font-semibold tracking-[0.3em] text-stone">{k.n.toUpperCase()}</span>
                <span className="line-mask">
                  <span data-kw className="font-display text-[clamp(0.95rem,0.5rem+1.15vw,1.6rem)] text-ink">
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
