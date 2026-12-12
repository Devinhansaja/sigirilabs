"use client";

import Link from "next/link";
import { forwardRef, useImperativeHandle, useRef } from "react";
import { ScrollSequence, type ScrollSequenceHandle } from "@/components/engine/ScrollSequence";
import { progressTween } from "@/components/engine/useSceneTimeline";
import { reveal } from "@/components/engine/SceneTransition";
import { timings } from "@/config/animation";
import { SceneCopy, Arrow } from "./SceneCopy";

export type RockLayerHandle = {
  build: (tl: gsap.core.Timeline, isMobile: boolean) => void;
};

/**
 * SCENE 02 — DISCOVER SIGIRI LABS.
 * The rendered 360° rotation of Sigiriya rock (a pre-rendered video sequence,
 * not real-time 3D geometry). It rises into view once the Lion Gate has gone, then
 * rotates with scroll while travelling to the right, as the copy reveals on the left.
 */
export const SigiriyaRockScene = forwardRef<RockLayerHandle>(function SigiriyaRockScene(_, ref) {
  const wrap = useRef<HTMLDivElement>(null);
  const seq = useRef<ScrollSequenceHandle>(null);
  const copy = useRef<HTMLDivElement>(null);
  const orbit = useRef<SVGEllipseElement>(null);

  useImperativeHandle(ref, () => ({
    build(tl, isMobile) {
      const t = timings.prologue;
      const w = wrap.current!;
      const c = copy.current!;
      const lines = c.querySelectorAll("[data-line]");

      // Rises into the centre of the empty stage after the gate has faded away.
      tl.fromTo(
        w,
        { scale: isMobile ? 0.7 : 0.5, autoAlpha: 0, x: 0, yPercent: 16 },
        { scale: isMobile ? 0.85 : 0.62, autoAlpha: 1, yPercent: 0, duration: t.rockReveal.end - t.rockReveal.start, ease: "power2.out" },
        t.rockReveal.start,
      );
      // Rotation is driven frame-by-frame by scroll.
      progressTween(tl, t.rockRotate.start, t.rockRotate.end, (p) => seq.current?.setProgress(p));
      // Horizontal travel synchronized with the first part of the rotation.
      tl.to(
        w,
        isMobile
          ? { y: "-30svh", scale: 1, duration: 0.18, ease: "power2.inOut" }
          : { x: "19vw", scale: 1, duration: 0.2, ease: "power2.inOut" },
        t.rockRotate.start,
      );
      if (orbit.current) {
        tl.fromTo(orbit.current, { strokeDashoffset: 1 }, { strokeDashoffset: 0, duration: 0.3 }, t.rockRotate.start + 0.04);
      }

      // Copy.
      tl.set(c, { autoAlpha: 1 }, t.copy.start - 0.001);
      reveal.fadeUp(tl, c.querySelectorAll("[data-eyebrow]"), t.copy.start, 0.05);
      reveal.lines(tl, lines, t.copy.start + 0.02, 0.07);
      reveal.rule(tl, c.querySelectorAll("[data-rule]"), t.copy.start + 0.08);
      reveal.mask(tl, c.querySelectorAll("[data-body]"), t.copy.start + 0.1, 0.07);
      reveal.fadeUp(tl, c.querySelectorAll("[data-cta] > *"), t.copy.start + 0.16, 0.05, 0.02);

      // Outro: the rock drifts on and out; copy lifts away.
      tl.to(w, isMobile ? { y: "-46svh", autoAlpha: 0, duration: 0.1 } : { x: "30vw", y: "-4vh", autoAlpha: 0, duration: 0.1, ease: "power1.in" }, t.outro.start);
      reveal.linesOut(tl, lines, t.outro.start, 0.05);
      reveal.fadeOut(tl, c.querySelectorAll("[data-eyebrow],[data-body],[data-cta],[data-rule]"), t.outro.start, 0.05);
    },
  }));

  return (
    <>
      <div className="blend absolute left-1/2 top-1/2 aspect-video w-[104vw] -translate-x-1/2 -translate-y-1/2 lg:w-[80vw]">
      <div ref={wrap} className="invisible absolute inset-0" style={{ opacity: 0 }}>
        <svg aria-hidden className="absolute inset-x-[12%] bottom-[8%] h-[24%] w-[76%] overflow-visible" viewBox="0 0 100 20" preserveAspectRatio="none">
          <ellipse
            ref={orbit}
            cx="50"
            cy="10"
            rx="49"
            ry="9"
            fill="none"
            stroke="#161616"
            strokeWidth="0.15"
            pathLength={1}
            strokeDasharray="1"
            vectorEffect="non-scaling-stroke"
            style={{ strokeDashoffset: 1 }}
          />
        </svg>
        <ScrollSequence
          ref={seq}
          sequence="sigiriya-rotation"
          label="A rendered model of Sigiriya rock rotating as you scroll"
          className="feather h-full w-full"
          eager
        />
      </div>
      </div>

      <div className="absolute inset-0 flex items-end px-6 pb-[6svh] lg:items-center lg:px-[6vw] lg:pb-0">
        <SceneCopy
          ref={copy}
          eyebrow="01 / SIGIRI LABS — Digital Studio"
          lines={["We Build Brands", <em key="f" className="text-maroon">People Stop For.</em>]}
          className="invisible interactive max-w-[40rem] lg:max-w-[38vw]"
          as="h1"
          body={
            <p>
              A Sri Lankan digital studio for social media handling, video editing, Meta ads and web development — built on the
              timeless craft of Sigiriya, made for brands that want to grow.
            </p>
          }
        >
          <Link href="/services" className="btn btn-primary">
            Our Services <Arrow />
          </Link>
          <Link href="/work" className="btn btn-ghost">
            See Our Work
          </Link>
        </SceneCopy>
      </div>
    </>
  );
});
