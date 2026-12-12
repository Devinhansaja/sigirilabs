"use client";

import Image from "next/image";
import Link from "next/link";
import { useId, useState, type PointerEvent } from "react";
import { AnimatePresence, motion, useMotionValue, useSpring, useReducedMotion } from "framer-motion";
import { lecturers, initials, type Lecturer } from "@/config/lecturers";
import { getCourse } from "@/config/courses";
import { DemoNotice, Monogram } from "./DemoNotice";

function TiltCard({ children }: { children: React.ReactNode }) {
  const prefersReduced = useReducedMotion();
  const rx = useMotionValue(0);
  const ry = useMotionValue(0);
  const srx = useSpring(rx, { stiffness: 160, damping: 18 });
  const sry = useSpring(ry, { stiffness: 160, damping: 18 });
  const onMove = (e: PointerEvent<HTMLDivElement>) => {
    if (prefersReduced || e.pointerType !== "mouse") return;
    const r = e.currentTarget.getBoundingClientRect();
    ry.set(((e.clientX - r.left) / r.width - 0.5) * 8);
    rx.set(-((e.clientY - r.top) / r.height - 0.5) * 6);
  };
  const reset = () => {
    rx.set(0);
    ry.set(0);
  };
  return (
    <motion.div
      onPointerMove={onMove}
      onPointerLeave={reset}
      style={{ rotateX: srx, rotateY: sry, transformPerspective: 1000 }}
      className="h-full"
    >
      {children}
    </motion.div>
  );
}

function LecturerCard({ l, headingLevel }: { l: Lecturer; headingLevel: "h2" | "h3" }) {
  const [open, setOpen] = useState(false);
  const bioId = useId();
  const H = headingLevel;
  return (
    <TiltCard>
      <article className="flex h-full flex-col border border-line bg-paper">
        <div className="relative aspect-[4/3] w-full">
          {l.photo ? (
            <Image src={l.photo} alt={`Portrait of ${l.name}`} fill sizes="(min-width:1024px) 26rem, 80vw" className="object-cover" />
          ) : (
            <Monogram text={initials(l.name)} className="absolute inset-0" />
          )}
          {l.isDemo && (
            <span className="absolute left-3 top-3 bg-paper px-2 py-1 text-[0.58rem] font-bold uppercase tracking-[0.2em] text-terracotta">
              Demo profile
            </span>
          )}
        </div>
        <div className="flex flex-1 flex-col p-6">
          <H className="font-display text-3xl leading-tight">{l.name}</H>
          <p className="mt-1 text-sm text-stone">{l.title}</p>
          <dl className="mt-5 space-y-3 text-sm">
            <div>
              <dt className="text-[0.6rem] font-semibold uppercase tracking-[0.24em] text-gold-deep">Qualifications</dt>
              <dd className="mt-0.5">{l.qualifications.join(" · ")}</dd>
            </div>
            <div>
              <dt className="text-[0.6rem] font-semibold uppercase tracking-[0.24em] text-gold-deep">Experience</dt>
              <dd className="mt-0.5">{l.experience}</dd>
            </div>
            <div>
              <dt className="text-[0.6rem] font-semibold uppercase tracking-[0.24em] text-gold-deep">Expertise</dt>
              <dd className="mt-1 flex flex-wrap gap-1.5">
                {l.expertise.map((e) => (
                  <span key={e} className="border border-line px-2 py-0.5 text-xs">
                    {e}
                  </span>
                ))}
              </dd>
            </div>
            <div>
              <dt className="text-[0.6rem] font-semibold uppercase tracking-[0.24em] text-gold-deep">Courses taught</dt>
              <dd className="mt-0.5">
                {l.courses.map((slug, i) => {
                  const c = getCourse(slug);
                  return c ? (
                    <span key={slug}>
                      {i > 0 && ", "}
                      <Link href={`/courses/${slug}`} className="link-underline">
                        {c.name}
                      </Link>
                    </span>
                  ) : null;
                })}
              </dd>
            </div>
          </dl>

          <AnimatePresence initial={false}>
            {open && (
              <motion.div
                id={bioId}
                initial={{ height: 0, opacity: 0 }}
                animate={{ height: "auto", opacity: 1 }}
                exit={{ height: 0, opacity: 0 }}
                transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
                className="overflow-hidden"
              >
                <div className="space-y-3 pt-5 text-sm leading-relaxed text-stone">
                  {l.biography.map((p, i) => (
                    <p key={i}>{p}</p>
                  ))}
                </div>
              </motion.div>
            )}
          </AnimatePresence>

          <div className="mt-auto flex flex-wrap items-center gap-4 pt-6">
            <Link href={`/lecturers/${l.slug}`} className="btn btn-primary h-11 px-5">
              View Profile
            </Link>
            <button
              type="button"
              aria-expanded={open}
              aria-controls={bioId}
              onClick={() => setOpen((o) => !o)}
              className="text-[0.7rem] font-semibold uppercase tracking-[0.18em] text-ink hover:text-maroon"
            >
              {open ? "Hide biography −" : "Read biography +"}
            </button>
          </div>
        </div>
      </article>
    </TiltCard>
  );
}

/** Editorial, horizontally scrolling lecturer showcase (native scroll + snap, keyboard accessible). */
export function LecturerShowcase({ headingLevel = "h3", showIntro = true }: { headingLevel?: "h2" | "h3"; showIntro?: boolean }) {
  return (
    <div>
      {showIntro && (
        <div className="mx-auto mb-10 max-w-7xl px-6">
          <DemoNotice>
            Lecturer profiles below are placeholders. Real names, photographs, qualifications and experience will be added once confirmed
            (edit <code className="text-ink">src/config/lecturers.ts</code>).
          </DemoNotice>
        </div>
      )}
      <ul
        className="flex snap-x snap-mandatory gap-6 overflow-x-auto px-6 pb-6 lg:px-[max(1.5rem,calc((100vw-80rem)/2+1.5rem))]"
        aria-label="Lecturers"
        tabIndex={0}
      >
        {lecturers.map((l) => (
          <li key={l.slug} className="w-[82vw] shrink-0 snap-start sm:w-[24rem]">
            <LecturerCard l={l} headingLevel={headingLevel} />
          </li>
        ))}
      </ul>
    </div>
  );
}
