"use client";

import Link from "next/link";
import { useEffect } from "react";
import { useEngine } from "@/components/engine/AnimationEngine";
import { Preloader } from "@/components/layout/Preloader";
import { SceneProgress } from "@/components/layout/SceneProgress";
import { LionGateScene } from "@/components/scenes/LionGateScene";
import { FrescoScene } from "@/components/scenes/FrescoScene";
import { SummitHotspotScene } from "@/components/scenes/SummitHotspotScene";
import { RoyalInnovationScene } from "@/components/scenes/RoyalInnovationScene";
import { AcademyScene } from "@/components/scenes/AcademyScene";
import { SupportScene } from "@/components/scenes/SupportScene";
import { LecturerShowcase } from "@/components/business/LecturerShowcase";
import { CourseExplorer } from "@/components/business/CourseExplorer";
import { services } from "@/config/portfolio";

/** Scrolls to a homepage chapter when arriving with a hash (e.g. /#advantage from another page). */
function HashScroll() {
  const { started, scrollTo } = useEngine();
  useEffect(() => {
    if (!started || !window.location.hash) return;
    const id = window.location.hash;
    const t = window.setTimeout(() => scrollTo(id, { immediate: true }), 120);
    return () => window.clearTimeout(t);
  }, [started, scrollTo]);
  return null;
}

export function HomeExperience() {
  return (
    <>
      <Preloader />
      <HashScroll />
      <SceneProgress />

      <LionGateScene />
      <FrescoScene />
      <SummitHotspotScene />
      <RoyalInnovationScene />
      <AcademyScene />

      {/* Studio — the agency side of SIGIRI LABS */}
      <section id="work" aria-labelledby="work-heading" className="relative z-10 bg-paper pb-8 pt-16 lg:pt-24">
        <div className="mx-auto max-w-7xl px-6">
          <div className="flex flex-wrap items-end justify-between gap-6">
            <div>
              <p className="eyebrow">Studio &amp; Academy</p>
              <h2 id="work-heading" className="mt-4 font-display text-[clamp(2.4rem,1.6rem+3vw,4.4rem)]">
                We build it. <em className="text-terracotta">We teach it.</em>
              </h2>
            </div>
            <Link href="/work" className="btn btn-ghost">
              See our work
            </Link>
          </div>
          <ul className="mt-12 grid gap-px bg-line md:grid-cols-3">
            {services.map((s) => (
              <li key={s.id} className="bg-paper">
                <Link href={s.href} className="group flex h-full flex-col p-8 transition-colors hover:bg-ivory lg:p-10">
                  <span className="font-display text-5xl text-gold">{s.number}</span>
                  <h3 className="mt-4 font-display text-3xl leading-tight">{s.title}</h3>
                  <p className="mt-3 flex-1 text-sm leading-relaxed text-stone">{s.body}</p>
                  <span className="mt-6 text-[0.66rem] font-semibold uppercase tracking-[0.22em] text-maroon">
                    {s.cta} <span className="inline-block transition-transform group-hover:translate-x-1">→</span>
                  </span>
                </Link>
              </li>
            ))}
          </ul>
        </div>
      </section>

      {/* Academy, continued — functional, calm content */}
      <section id="lecturers" aria-labelledby="lecturers-heading" className="relative z-10 bg-paper pb-24 pt-10 lg:pt-16">
        <div className="mx-auto mb-12 flex max-w-7xl flex-wrap items-end justify-between gap-6 px-6">
          <div>
            <p className="eyebrow">Mentors</p>
            <h2 id="lecturers-heading" className="mt-4 font-display text-[clamp(2.4rem,1.6rem+3vw,4.4rem)]">
              Learn from people who <em className="text-maroon">guide</em>.
            </h2>
          </div>
          <Link href="/lecturers" className="btn btn-ghost">
            All lecturers
          </Link>
        </div>
        <LecturerShowcase />
      </section>

      <section id="courses" aria-labelledby="courses-heading" className="relative z-10 bg-paper pb-28">
        <div className="mx-auto mb-4 max-w-7xl px-6">
          <p className="eyebrow">Course Explorer</p>
          <h2 id="courses-heading" className="mt-4 font-display text-[clamp(2.4rem,1.6rem+3vw,4.4rem)]">
            Find your <em className="text-forest">path</em>.
          </h2>
        </div>
        <CourseExplorer limit={4} />
      </section>

      <SupportScene />
    </>
  );
}
