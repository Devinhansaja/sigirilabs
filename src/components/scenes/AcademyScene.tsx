"use client";

import Image from "next/image";
import Link from "next/link";
import { useRef } from "react";
import { ScrollSequence, type ScrollSequenceHandle } from "@/components/engine/ScrollSequence";
import { SceneContainer } from "@/components/engine/SceneContainer";
import { progressTween, useSceneTimeline } from "@/components/engine/useSceneTimeline";
import { reveal } from "@/components/engine/SceneTransition";
import { useEngine } from "@/components/engine/AnimationEngine";
import { timings } from "@/config/animation";
import { stills } from "@/config/assets";
import { SceneCopy, Arrow } from "./SceneCopy";
import { StaticScene } from "./StaticScene";

const body = "Learn, explore, and grow through meaningful education designed to connect knowledge with real-world possibilities.";

const pillars = [
  { n: "I", title: "Lecturers", text: "Learn from educators and practitioners who guide every step.", href: "/lecturers", cta: "Meet our lecturers" },
  { n: "II", title: "Courses", text: "Explore learning paths across technology, creativity and practical skills.", href: "/courses", cta: "Browse courses" },
];

/**
 * SCENE 06 — SIGIRI LABS ACADEMY.
 *
 * The original classroom illustration establishes the section's identity.
 * The two animated classroom clips feature different characters, so they are
 * never morphed into each other: each is introduced by a deliberate golden
 * wipe cut. Clip 1d0ba6dd (camera pulls back to reveal the teacher and three
 * students) is the primary sequence; 8a9f9f8c follows as a second "shot".
 */
export function AcademyScene() {
  const { reduced, hydrated } = useEngine();
  const track = useRef<HTMLElement>(null);
  const visual = useRef<HTMLDivElement>(null);
  const still = useRef<HTMLDivElement>(null);
  const shot1 = useRef<HTMLDivElement>(null);
  const shot2 = useRef<HTMLDivElement>(null);
  const seq1 = useRef<ScrollSequenceHandle>(null);
  const seq2 = useRef<ScrollSequenceHandle>(null);
  const wipe = useRef<HTMLSpanElement>(null);
  const caption = useRef<HTMLDivElement>(null);
  const copy = useRef<HTMLDivElement>(null);
  const pillarList = useRef<HTMLDivElement>(null);
  const t = timings.academy;

  useSceneTimeline(
    track,
    ({ tl, isMobile }) => {
      const c = copy.current!;
      // Establishing still.
      const e = t.establish;
      tl.fromTo(visual.current, { autoAlpha: 0, scale: 0.86, y: "6vh" }, { autoAlpha: 1, scale: 1, y: 0, duration: e.end - e.start, ease: "power2.out" }, e.start);
      tl.set(caption.current, { autoAlpha: 1 }, e.start + 0.02);
      reveal.fadeUp(tl, caption.current!.querySelectorAll("[data-eyebrow]"), e.start + 0.03, 0.05);
      reveal.lines(tl, caption.current!.querySelectorAll("[data-line]"), e.start + 0.04, 0.06);

      // Cut 1 — golden wipe from the illustration to the primary animated classroom.
      const cut = (from: HTMLElement, to: HTMLElement, at: number, span: number) => {
        tl.fromTo(wipe.current, { left: "0%", autoAlpha: 0 }, { autoAlpha: 1, duration: 0.005 }, at);
        tl.to(wipe.current, { left: "100%", duration: span, ease: "power2.inOut" }, at);
        tl.fromTo(to, { clipPath: "inset(0% 100% 0% 0%)", autoAlpha: 1 }, { clipPath: "inset(0% 0% 0% 0%)", duration: span, ease: "power2.inOut" }, at);
        tl.to(from, { autoAlpha: 0, duration: 0.005 }, at + span);
        tl.to(wipe.current, { autoAlpha: 0, duration: 0.005 }, at + span);
      };
      cut(still.current!, shot1.current!, t.cutToVideo.start, t.cutToVideo.end - t.cutToVideo.start);
      progressTween(tl, t.frames.start, t.frames.end, (p) => seq1.current?.setProgress(p));

      // Caption leaves; the visual moves aside to make room for the academy content.
      reveal.linesOut(tl, caption.current!.querySelectorAll("[data-line]"), t.moveAside.start - 0.04, 0.04);
      reveal.fadeOut(tl, caption.current!.querySelectorAll("[data-eyebrow]"), t.moveAside.start - 0.04, 0.04);
      tl.to(
        visual.current,
        isMobile ? { y: "-9svh", scale: 0.8, duration: t.moveAside.end - t.moveAside.start, ease: "power2.inOut" } : { x: "-22vw", scale: 0.86, duration: t.moveAside.end - t.moveAside.start, ease: "power2.inOut" },
        t.moveAside.start,
      );

      tl.set(c, { autoAlpha: 1 }, t.copy.start - 0.001);
      reveal.fadeUp(tl, c.querySelectorAll("[data-eyebrow]"), t.copy.start, 0.04);
      reveal.lines(tl, c.querySelectorAll("[data-line]"), t.copy.start + 0.02, 0.06);
      reveal.rule(tl, c.querySelectorAll("[data-rule]"), t.copy.start + 0.07, 0.05);
      reveal.mask(tl, c.querySelectorAll("[data-body]"), t.copy.start + 0.08, 0.06);
      tl.set(pillarList.current, { autoAlpha: 1 }, t.copy.start + 0.1);
      reveal.fadeUp(tl, pillarList.current!.children, t.copy.start + 0.11, 0.05, 0.02);

      // Cut 2 — a second, deliberate shot (different characters, so a cut, not a morph).
      cut(shot1.current!, shot2.current!, t.cutToSecond.start, t.cutToSecond.end - t.cutToSecond.start);
      progressTween(tl, t.secondFrames.start, t.secondFrames.end, (p) => seq2.current?.setProgress(p));
      // No outro: the final composition scrolls away naturally into the lecturer showcase.
    },
    hydrated && !reduced,
  );

  if (reduced) {
    return (
      <StaticScene
        id="academy"
        label="SIGIRI LABS Academy"
        image={stills.classroom}
        imageSide="left"
        eyebrow="05 / SIGIRI LABS Academy"
        title={
          <>
            Ancient Wisdom.
            <br />
            Future Skills.
          </>
        }
      >
        <p className="lede">{body}</p>
        <div className="mt-8 flex flex-wrap gap-3">
          <Link href="/courses" className="btn btn-primary">
            Browse courses
          </Link>
          <Link href="/lecturers" className="btn btn-ghost">
            Meet our lecturers
          </Link>
        </div>
      </StaticScene>
    );
  }

  return (
    <SceneContainer
      ref={track}
      id="academy-track"
      label="SIGIRI LABS Academy"
      length={t.length}
      overlap={t.overlap}
      anchors={[{ id: "academy", at: 0.12 }]}
    >
      <div className="blend absolute left-1/2 top-[30%] aspect-video w-[110vw] -translate-x-1/2 -translate-y-1/2 lg:top-[54%] lg:w-[min(66vw,112vh)]">
      <div ref={visual} className="invisible absolute inset-0">
        <div ref={still} className="feather absolute inset-0">
          <Image src={stills.classroom.src} alt={stills.classroom.alt} fill sizes="(min-width:1024px) 66vw, 110vw" className="object-contain" />
        </div>
        <div ref={shot1} className="invisible absolute inset-0">
          <ScrollSequence
            ref={seq1}
            sequence="classroom-01"
            label="An animated ancient classroom: the camera pulls back to reveal a teacher and three students"
            className="feather-strong h-full w-full"
          />
        </div>
        <div ref={shot2} className="invisible absolute inset-0">
          <ScrollSequence
            ref={seq2}
            sequence="classroom-02"
            label="A teacher guiding two students as they write on palm-leaf manuscripts"
            className="feather h-full w-full"
          />
        </div>
        <span ref={wipe} aria-hidden className="invisible absolute inset-y-[6%] w-px bg-gold shadow-[0_0_24px_4px_rgba(184,140,81,.45)]" />
      </div>
      </div>

      {/* Establishing caption */}
      <div ref={caption} className="invisible absolute inset-x-0 top-[calc(var(--nav-h)+2svh)] px-6 text-center">
        <p data-eyebrow className="eyebrow">
          05 / SIGIRI LABS Academy
        </p>
        <p className="mt-3 font-display text-[clamp(1.6rem,1.2rem+1.4vw,2.6rem)] italic text-stone">
          <span className="line-mask">
            <span data-line>Where every lesson begins with a teacher.</span>
          </span>
        </p>
      </div>

      <div className="absolute inset-0 flex items-end px-6 pb-[5svh] lg:items-center lg:justify-end lg:px-[6vw] lg:pb-0">
        <div className="w-full max-w-[36rem] lg:w-[34vw]">
          <SceneCopy
            ref={copy}
            className="interactive invisible"
            eyebrow="05 / SIGIRI LABS Academy"
            lines={["Ancient Wisdom.", <em key="f" className="text-forest">Future Skills.</em>]}
            body={<p>{body}</p>}
          />
          <div ref={pillarList} className="interactive invisible mt-8 grid grid-cols-2 gap-6 lg:mt-10">
            {pillars.map((p) => (
              <Link key={p.title} href={p.href} className="group block border-t border-line pt-4">
                <span className="text-[0.62rem] font-semibold tracking-[0.3em] text-gold-deep">{p.n}</span>
                <span className="mt-1 block font-display text-2xl lg:text-3xl">{p.title}</span>
                <span className="mt-2 hidden text-sm leading-relaxed text-stone sm:block">{p.text}</span>
                <span className="mt-3 inline-flex items-center gap-2 text-[0.7rem] font-semibold uppercase tracking-[0.18em] text-ink group-hover:text-maroon">
                  {p.cta} <Arrow />
                </span>
              </Link>
            ))}
          </div>
        </div>
      </div>
    </SceneContainer>
  );
}
