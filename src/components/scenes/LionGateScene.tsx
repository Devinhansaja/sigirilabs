"use client";

import Link from "next/link";
import { useRef, useSyncExternalStore } from "react";
import { ScrollSequence, type ScrollSequenceHandle } from "@/components/engine/ScrollSequence";
import { SceneContainer } from "@/components/engine/SceneContainer";
import { progressTween, useSceneTimeline } from "@/components/engine/useSceneTimeline";
import { useEngine } from "@/components/engine/AnimationEngine";
import { timings } from "@/config/animation";
import { stills } from "@/config/assets";
import { chooseSize, gateBoxWidth } from "@/lib/sequence-loader";
import type { SequenceSize } from "@/config/assets";
import { SigiriyaRockScene, type RockLayerHandle } from "./SigiriyaRockScene";
import { StaticScene } from "./StaticScene";
import { Arrow } from "./SceneCopy";
import { BrahmiMark } from "@/components/effects/Brahmi";

/**
 * SCENE 01 — THE LION GATE (+ SCENE 02 inside the same pinned track).
 *
 * The supplied Lion Paw video already splits the entrance exactly through the
 * centre of the staircase; scroll scrubs frames 0–144 (later frames contain a
 * camera drift, so they are not used). The opening is then continued by drawing
 * the left and right halves of the last frame as separately masked layers that
 * travel to the screen edges — still solid, never fading, never deforming.
 *
 * The gate canvas uses `mix-blend-mode: multiply`, so its white backdrop
 * becomes transparent and the Sigiriya rock (Scene 02) is seen through the
 * widening central opening. Reverse scroll closes the gate exactly.
 */
const noopSubscribe = () => () => {};

export function LionGateScene() {
  const { reduced, hydrated } = useEngine();
  const track = useRef<HTMLElement>(null);
  const gateWrap = useRef<HTMLDivElement>(null);
  const gate = useRef<ScrollSequenceHandle>(null);
  const intro = useRef<HTMLDivElement>(null);
  const rock = useRef<RockLayerHandle>(null);
  // Rendition chosen once on the client (same rule as the preloader, so both share one cache).
  const gateSize = useSyncExternalStore<SequenceSize | undefined>(
    noopSubscribe,
    () => chooseSize(gateBoxWidth()),
    () => undefined,
  );

  const t = timings.prologue;

  useSceneTimeline(
    track,
    ({ tl, isMobile }) => {
      const introEls = intro.current!.querySelectorAll("[data-intro]");
      // Gentle exit of the small intro typography only (the gate itself never fades before opening).
      tl.to(introEls, { autoAlpha: 0, y: -16, duration: 0.05, stagger: 0.01, ease: "power1.in" }, 0.01);

      // 1) Video-driven opening, frame-accurate.
      progressTween(tl, t.gate.start, t.gate.end, (p) => gate.current?.setProgress(p));

      // 2) Extended opening with separately masked halves (eased so it continues the video's motion).
      progressTween(tl, t.split.start, t.split.end, (p) => gate.current?.setSplit(p * p * (isMobile ? 0.42 : 0.36)));

      // Subtle forward "camera" push as the visitor walks through the gate.
      tl.fromTo(gateWrap.current, { scale: 1 }, { scale: isMobile ? 1.08 : 1.14, duration: t.split.end - 0.12, ease: "power1.in" }, 0.12);
      // The gate fades away as its halves part — the stage is empty before the rock arrives.
      tl.to(gateWrap.current, { autoAlpha: 0, duration: t.gateExit.end - t.gateExit.start, ease: "power1.in" }, t.gateExit.start);

      rock.current?.build(tl, isMobile);
    },
    hydrated && !reduced && Boolean(gateSize),
    [gateSize],
  );

  if (reduced) {
    return (
      <>
        <StaticScene
          id="gateway"
          label="The Lion Gate"
          image={stills.lionGate}
          eyebrow="The Gateway to the Future"
          title="SIGIRI LABS"
        >
          <p className="lede">Where heritage meets the future.</p>
        </StaticScene>
        <StaticScene
          id="discover"
          label="Discover SIGIRI LABS"
          image={stills.rock}
          eyebrow="01 / SIGIRI LABS — Digital Studio"
          title={
            <>
              We Build Brands
              <br />
              <em className="text-maroon">People Stop For.</em>
            </>
          }
        >
          <p className="lede">
            A Sri Lankan digital studio for social media handling, video editing, Meta ads and web development — built on the timeless
            craft of Sigiriya, made for brands that want to grow.
          </p>
          <div className="mt-8 flex flex-wrap gap-3">
            <Link href="/services" className="btn btn-primary">
              Our Services <Arrow />
            </Link>
            <Link href="/work" className="btn btn-ghost">
              See Our Work
            </Link>
          </div>
        </StaticScene>
      </>
    );
  }

  return (
    <SceneContainer
      ref={track}
      id="prologue"
      label="The Lion Gate and Discover SIGIRI LABS"
      length={t.length}
      anchors={[
        { id: "gateway", at: 0 },
        { id: "discover", at: t.discoverAnchor },
      ]}
      stageClassName="bg-paper"
    >
      {/* Scene 02 — rises into place once the gate has gone */}
      <SigiriyaRockScene ref={rock} />

      {/* Scene 01 — the gate */}
      <div className="blend absolute left-1/2 top-[53%] aspect-video w-[145vw] -translate-x-1/2 -translate-y-1/2 mix-blend-multiply md:w-[min(100vw,190vh)]">
      <div ref={gateWrap} className="absolute inset-0">
        {!gateSize && (
          // eslint-disable-next-line @next/next/no-img-element
          <img src="/sequences/lion-gate/poster.webp" alt="" aria-hidden className="h-full w-full object-contain" />
        )}
        {gateSize && (
          <ScrollSequence
            ref={gate}
            sequence="lion-gate"
            range={t.gateFrames}
            size={gateSize}
            eager
            label="The Sigiriya Lion Paw entrance opening through the centre of its staircase as you scroll"
            className="h-full w-full"
          />
        )}
      </div>
      </div>

      {/* Intro typography — small, never covering the paws */}
      <div ref={intro} className="pointer-events-none absolute inset-0">
        <div data-intro className="absolute inset-x-0 top-[calc(var(--nav-h)+1.5svh)] px-4 text-center">
          <BrahmiMark className="block text-[clamp(1.5rem,1.1rem+1.4vw,2.4rem)]" />
          <p className="mt-2 font-display text-[clamp(0.78rem,0.7rem+0.4vw,1.05rem)] tracking-[0.32em] text-stone">
            <span className="sr-only">SIGIRI LABS — </span>SOCIAL · VIDEO · META ADS · WEB
          </p>
        </div>
        <div data-intro className="absolute inset-x-0 bottom-[3.5svh] flex flex-col items-center gap-3">
          <span className="text-[0.62rem] font-semibold tracking-[0.34em] text-stone">SCROLL TO BEGIN</span>
          <span aria-hidden className="relative block h-10 w-px overflow-hidden bg-line">
            <span className="scroll-cue-line absolute inset-0 bg-gold" />
          </span>
        </div>
      </div>
    </SceneContainer>
  );
}
