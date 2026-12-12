"use client";

import dynamic from "next/dynamic";
import { useCallback, useEffect, useRef, useState } from "react";
import { ScrollSequence, type ScrollSequenceHandle } from "@/components/engine/ScrollSequence";
import { SceneContainer } from "@/components/engine/SceneContainer";
import { progressTween, useSceneTimeline } from "@/components/engine/useSceneTimeline";
import { reveal, RevealLines } from "@/components/engine/SceneTransition";
import { useEngine } from "@/components/engine/AnimationEngine";
import { timings } from "@/config/animation";
import { hotspots, hotspotPosition } from "@/config/hotspots";
import { stills } from "@/config/assets";
import { StaticScene } from "./StaticScene";

const GoldDust = dynamic(() => import("@/components/effects/GoldDust"), { ssr: false });

type Phase = "intro" | "hotspots" | "overview" | "statement";

/**
 * SCENE 04 — WHY CHOOSE SIGIRI LABS.
 *
 * The summit miniature sequence moves toward an overhead view with scroll.
 * Six golden hotspots are positioned with normalized, frame-keyed anchors
 * (see config/hotspots.ts) — a 2D overlay aligned to the pre-rendered video,
 * not 3D surface picking. Scroll stages activate them one by one; each marker
 * is a real button that jumps to its stage and reveals its content.
 */
export function SummitHotspotScene() {
  const { reduced, hydrated, lowPower, scrollTo } = useEngine();
  const track = useRef<HTMLElement>(null);
  const model = useRef<HTMLDivElement>(null);
  const seq = useRef<ScrollSequenceHandle>(null);
  const heading = useRef<HTMLDivElement>(null);
  const statement = useRef<HTMLDivElement>(null);
  const blueprint = useRef<SVGSVGElement>(null);
  const markers = useRef<(HTMLButtonElement | null)[]>([]);
  const panel = useRef<HTMLDivElement>(null);
  const connector = useRef<SVGPathElement>(null);
  const stage = useRef<HTMLDivElement>(null);
  const [active, setActive] = useState(-1);
  const [phase, setPhase] = useState<Phase>("intro");
  const [inView, setInView] = useState(false);
  const activeRef = useRef(-1);
  const phaseRef = useRef<Phase>("intro");
  const t = timings.advantage;
  const step = (t.hotspots.end - t.hotspots.start) / hotspots.length;

  // Frame-dependent anchor positions (no React re-render per frame).
  const placeMarkers = useCallback((frame: number) => {
    hotspots.forEach((h, i) => {
      const el = markers.current[i];
      if (!el) return;
      const { x, y } = hotspotPosition(h, frame);
      el.style.left = `${x * 100}%`;
      el.style.top = `${y * 100}%`;
    });
  }, []);

  // Animated SVG connector from the active marker to its floating label.
  const drawConnector = useCallback(() => {
    const path = connector.current;
    const st = stage.current;
    const i = activeRef.current;
    if (!path || !st) return;
    const m = markers.current[i];
    const p = panel.current;
    if (i < 0 || !m || !p || phaseRef.current !== "hotspots" || window.innerWidth < 1024) {
      path.setAttribute("d", "");
      return;
    }
    const s = st.getBoundingClientRect();
    const a = m.getBoundingClientRect();
    const b = p.getBoundingClientRect();
    const ax = a.left + a.width / 2 - s.left;
    const ay = a.top + a.height / 2 - s.top;
    const left = hotspots[i].side === "left";
    const bx = (left ? b.right : b.left) - s.left;
    const by = b.top + 28 - s.top;
    const mx = ax + (bx - ax) * 0.55;
    path.setAttribute("d", `M${ax},${ay} L${mx},${by} L${bx},${by}`);
  }, []);

  useEffect(() => {
    drawConnector();
    const path = connector.current;
    if (path && active >= 0) {
      const len = path.getTotalLength?.() ?? 0;
      path.style.strokeDasharray = `${len}`;
      path.animate?.([{ strokeDashoffset: len }, { strokeDashoffset: 0 }], { duration: 700, easing: "cubic-bezier(.22,1,.36,1)", fill: "forwards" });
    }
  }, [active, phase, drawConnector]);

  useEffect(() => {
    const onResize = () => drawConnector();
    window.addEventListener("resize", onResize);
    return () => window.removeEventListener("resize", onResize);
  }, [drawConnector]);

  useEffect(() => {
    const el = track.current;
    if (!el) return;
    const io = new IntersectionObserver((e) => setInView(e[0].isIntersecting), { rootMargin: "0px" });
    io.observe(el);
    return () => io.disconnect();
  }, [reduced]);

  useSceneTimeline(
    track,
    ({ tl, isMobile }) => {
      const head = heading.current!;
      // Stage 1 — the summit emerges into the centre; heading reveals.
      tl.fromTo(model.current, { scale: 0.72, autoAlpha: 0, y: "8vh" }, { scale: 1, autoAlpha: 1, y: 0, duration: t.intro.end - t.intro.start, ease: "power2.out" }, t.intro.start);
      tl.set(head, { autoAlpha: 1 }, t.intro.start + 0.02);
      reveal.fadeUp(tl, head.querySelectorAll("[data-eyebrow]"), t.intro.start + 0.03, 0.05);
      reveal.lines(tl, head.querySelectorAll("[data-line]"), t.intro.start + 0.05, 0.07);

      // Stage 2 — camera moves toward the elevated overhead view (video frames).
      progressTween(tl, t.frames.start, t.frames.end, (p) => seq.current?.setProgress(p));
      if (blueprint.current) {
        tl.fromTo(blueprint.current.querySelectorAll("[data-bp]"), { strokeDashoffset: 1 }, { strokeDashoffset: 0, duration: 0.2, stagger: 0.01 }, t.frames.start + 0.06);
        tl.fromTo(blueprint.current, { autoAlpha: 0 }, { autoAlpha: 1, duration: 0.06 }, t.frames.start + 0.04);
      }
      // Heading moves up and quiets down so the hotspots own the stage.
      tl.to(head, { y: isMobile ? 0 : "-2vh", scale: 0.82, transformOrigin: "50% 0%", duration: 0.08 }, t.hotspots.start - 0.06);

      // Stages 3–5 — hotspots one by one, then the overview.
      tl.fromTo(markers.current.filter(Boolean), { autoAlpha: 0, scale: 0.4 }, { autoAlpha: 1, scale: 1, duration: 0.03, stagger: 0.004 }, t.hotspots.start - 0.035);
      progressTween(tl, t.hotspots.start, t.overview.end, (p) => {
        const abs = t.hotspots.start + p * (t.overview.end - t.hotspots.start);
        let nextPhase: Phase = "hotspots";
        let idx = Math.min(hotspots.length - 1, Math.floor((abs - t.hotspots.start) / step));
        if (p <= 0) {
          nextPhase = "intro";
          idx = -1;
        } else if (abs >= t.overview.start) {
          nextPhase = "overview";
          idx = -1;
        }
        if (idx !== activeRef.current) {
          activeRef.current = idx;
          setActive(idx);
        }
        if (nextPhase !== phaseRef.current && phaseRef.current !== "statement") {
          phaseRef.current = nextPhase;
          setPhase(nextPhase);
        }
      });

      // Stage 6 — the brand statement.
      const st = statement.current!;
      tl.to(model.current, { scale: 0.86, autoAlpha: 0.14, duration: 0.05 }, t.statement.start);
      tl.to([head, blueprint.current], { autoAlpha: 0, duration: 0.04 }, t.statement.start);
      tl.to(markers.current.filter(Boolean), { autoAlpha: 0, duration: 0.03 }, t.statement.start);
      tl.set(st, { autoAlpha: 1 }, t.statement.start);
      reveal.lines(tl, st.querySelectorAll("[data-line]"), t.statement.start + 0.01, 0.05);
      reveal.rule(tl, st.querySelectorAll("[data-rule]"), t.statement.start + 0.04, 0.04);
      progressTween(tl, t.statement.start, 1, (p) => {
        const next: Phase = p > 0 ? "statement" : phaseRef.current === "statement" ? "overview" : phaseRef.current;
        if (next !== phaseRef.current) {
          phaseRef.current = next;
          setPhase(next);
        }
      });
      // Outro.
      tl.to(model.current, { autoAlpha: 0, duration: 0.04 }, t.outro.start);
      reveal.linesOut(tl, st.querySelectorAll("[data-line]"), t.outro.start + 0.01, 0.035);
      tl.to(st.querySelectorAll("[data-rule]"), { scaleX: 0, duration: 0.03 }, t.outro.start + 0.01);
    },
    hydrated && !reduced,
  );

  const jumpTo = (i: number) => {
    const el = track.current;
    if (!el) return;
    const top = el.getBoundingClientRect().top + window.scrollY;
    const dist = el.offsetHeight - window.innerHeight;
    scrollTo(top + (t.hotspots.start + (i + 0.5) * step) * dist);
    activeRef.current = i;
    setActive(i);
  };

  const list = (
    <ol className="grid gap-px bg-line sm:grid-cols-2 lg:grid-cols-3">
      {hotspots.map((h) => (
        <li key={h.id} className="bg-paper p-6">
          <span className="font-display text-3xl text-gold">{h.number}</span>
          <h3 className="mt-3 font-display text-2xl">{h.title}</h3>
          <p className="mt-2 text-sm leading-relaxed text-stone">{h.body}</p>
        </li>
      ))}
    </ol>
  );

  if (reduced) {
    return (
      <>
        <StaticScene
          id="advantage"
          label="Why choose SIGIRI LABS"
          image={stills.summit}
          eyebrow="03 / Why SIGIRI LABS"
          title="Built Like a Fortress"
        >
          <p className="lede">We don&apos;t just post. We build what&apos;s next.</p>
        </StaticScene>
        <div className="mx-auto max-w-7xl px-6 pb-24">{list}</div>
      </>
    );
  }

  const current = active >= 0 ? hotspots[active] : null;

  return (
    <>
      <SceneContainer
        ref={track}
        id="advantage-track"
        label="Why SIGIRI LABS"
        length={t.length}
        overlap={t.overlap}
        anchors={[{ id: "advantage", at: 0.1 }]}
      >
        <div ref={stage} className="absolute inset-0">
          {inView && !lowPower && (
            <div className="absolute inset-0 hidden opacity-70 lg:block" aria-hidden>
              <GoldDust count={220} />
            </div>
          )}

          {/* Fine architectural blueprint lines */}
          <svg ref={blueprint} aria-hidden className="invisible absolute inset-0 h-full w-full" preserveAspectRatio="none" viewBox="0 0 100 100">
            {[18, 50, 82].map((x) => (
              <line key={`v${x}`} data-bp x1={x} y1="6" x2={x} y2="94" stroke="#161616" strokeOpacity=".35" strokeWidth=".08" pathLength={1} strokeDasharray="1" vectorEffect="non-scaling-stroke" />
            ))}
            {[22, 78].map((y) => (
              <line key={`h${y}`} data-bp x1="4" y1={y} x2="96" y2={y} stroke="#161616" strokeOpacity=".3" strokeWidth=".08" pathLength={1} strokeDasharray="1" vectorEffect="non-scaling-stroke" />
            ))}
            <circle data-bp cx="50" cy="52" r="30" fill="none" stroke="#161616" strokeOpacity=".25" strokeWidth=".08" pathLength={1} strokeDasharray="1" vectorEffect="non-scaling-stroke" />
          </svg>

          {/* The summit model, always centred */}
          <div className="blend absolute left-1/2 top-[46%] aspect-video w-[135vw] -translate-x-1/2 -translate-y-1/2 sm:w-[100vw] lg:top-[54%] lg:w-[min(76vw,128vh)]">
          <div ref={model} className="invisible absolute inset-0">
            <ScrollSequence
              ref={seq}
              sequence="summit"
              label="Miniature model of the Sigiriya summit; the camera rises to an overhead view as you scroll"
              className="feather h-full w-full"
              onFrame={placeMarkers}
            />
          </div>
          </div>

          {/* Hotspot overlay: same geometry as the model, but not blended, so the gold markers keep their colour */}
          <div className="absolute left-1/2 top-[46%] aspect-video w-[135vw] -translate-x-1/2 -translate-y-1/2 sm:w-[100vw] lg:top-[54%] lg:w-[min(76vw,128vh)]">
            {hotspots.map((h, i) => {
              const isActive = active === i || phase === "overview";
              return (
                <button
                  key={h.id}
                  ref={(el) => {
                    markers.current[i] = el;
                  }}
                  type="button"
                  onClick={() => jumpTo(i)}
                  aria-label={`${h.number}: ${h.title} — ${h.area}`}
                  aria-pressed={active === i}
                  className="interactive invisible absolute z-10 -ml-[22px] -mt-[22px] grid h-11 w-11 place-items-center"
                  style={{ left: `${h.keyframes[0].x * 100}%`, top: `${h.keyframes[0].y * 100}%` }}
                >
                  <span
                    aria-hidden
                    className={`absolute inset-0 rounded-full transition-all duration-500 ${active === i ? "bg-gold/25 blur-md" : ""}`}
                  />
                  {active === i && <span aria-hidden className="hotspot-ring" />}
                  <span
                    aria-hidden
                    className={`relative grid place-items-center rounded-full border border-gold transition-all duration-500 ${
                      active === i
                        ? "h-8 w-8 border-2 border-paper bg-gold text-[0.62rem] font-bold text-paper shadow-[0_0_0_5px_rgba(40,40,40,.35),0_0_34px_6px_rgba(184,140,81,.75)]"
                        : isActive
                          ? "h-7 w-7 border-2 border-paper bg-gold text-[0.6rem] font-bold text-paper shadow-[0_4px_14px_rgba(28,28,28,.35)]"
                          : "h-4 w-4 border-2 border-paper bg-gold/90 shadow-[0_2px_8px_rgba(28,28,28,.35)]"
                    }`}
                  >
                    {isActive ? h.number : ""}
                  </span>
                  {phase === "overview" && (
                    <span className="absolute left-full top-1/2 ml-2 hidden -translate-y-1/2 whitespace-nowrap bg-paper/85 px-2 py-1 text-[0.68rem] font-semibold tracking-[0.12em] text-ink backdrop-blur-sm lg:block">
                      {h.title}
                    </span>
                  )}
                </button>
              );
            })}
          </div>

          {/* Heading */}
          <div ref={heading} className="invisible absolute inset-x-0 top-[calc(var(--nav-h)+2svh)] px-6 text-center">
            <p data-eyebrow className="eyebrow mb-4">
              03 / Why SIGIRI LABS
            </p>
            <RevealLines
              lines={["Built Like a Fortress"]}
              className="font-display text-[clamp(2.1rem,1.2rem+3.4vw,4.8rem)] uppercase tracking-[0.02em]"
            />
          </div>

          {/* Connector + floating editorial label */}
          <svg aria-hidden className="absolute inset-0 hidden h-full w-full lg:block" style={{ filter: "drop-shadow(0 0 1.5px #fff) drop-shadow(0 0 1px #fff)" }}>
            <path ref={connector} fill="none" stroke="#161616" strokeWidth="1.5" />
          </svg>
          <div
            ref={panel}
            aria-live="polite"
            className={`interactive absolute bottom-[calc(3svh+3.25rem)] left-4 right-4 transition-all duration-700 ease-[var(--ease-cinema)] lg:bottom-auto lg:top-[38%] lg:w-[22rem] ${
              current && phase === "hotspots" ? "translate-y-0 opacity-100" : "pointer-events-none translate-y-4 opacity-0"
            } ${current?.side === "left" ? "lg:left-[4vw] lg:right-auto" : "lg:left-auto lg:right-[9vw]"}`}
          >
            {current && (
              <div className="border border-line bg-paper/92 p-4 shadow-[0_30px_60px_-30px_rgba(28,28,28,.25)] backdrop-blur-md sm:p-6 lg:p-7">
                <div className="flex items-baseline justify-between">
                  <span className="font-display text-3xl leading-none text-gold lg:text-5xl" key={current.number}>
                    {current.number}
                  </span>
                  <span className="text-[0.62rem] font-semibold tracking-[0.28em] text-stone">
                    {String(active + 1).padStart(2, "0")} / {String(hotspots.length).padStart(2, "0")}
                  </span>
                </div>
                <h3 className="mt-2 font-display text-2xl leading-tight lg:mt-4 lg:text-3xl">{current.title}</h3>
                <p className="mt-2 text-[0.85rem] leading-snug text-stone lg:mt-3 lg:text-sm lg:leading-relaxed">{current.body}</p>
                <p className="mt-3 hidden text-[0.62rem] font-semibold uppercase tracking-[0.24em] text-gold-deep sm:block lg:mt-4">{current.area}</p>
              </div>
            )}
          </div>

          {/* Mobile: stacked, touch-friendly hotspot tabs */}
          <div
            className={`interactive absolute inset-x-4 bottom-[3svh] flex justify-center gap-2 transition-opacity duration-500 lg:hidden ${
              phase === "hotspots" || phase === "overview" ? "opacity-100" : "pointer-events-none opacity-0"
            }`}
            role="group"
            aria-label="Choose a reason"
          >
            {hotspots.map((h, i) => (
              <button
                key={h.id}
                type="button"
                onClick={() => jumpTo(i)}
                aria-label={h.title}
                aria-pressed={active === i}
                className={`grid h-10 w-10 place-items-center rounded-full border text-[0.65rem] font-semibold transition-colors ${
                  active === i ? "border-gold bg-gold text-paper" : "border-line bg-paper text-ink"
                }`}
              >
                {h.number}
              </button>
            ))}
          </div>

          {/* Overview caption */}
          <p
            className={`absolute bottom-[calc(3svh+3.75rem)] left-1/2 -translate-x-1/2 whitespace-nowrap text-center lg:bottom-[6svh] text-[0.7rem] font-semibold uppercase tracking-[0.3em] text-stone transition-opacity duration-700 ${
              phase === "overview" ? "opacity-100" : "opacity-0"
            }`}
          >
            Six reasons · One team
          </p>

          {/* Final statement */}
          <div ref={statement} className="invisible absolute inset-0 grid place-items-center px-6 text-center">
            <div>
              <RevealLines
                as="p"
                lines={["We don’t just post.", <em key="i" className="text-maroon">We build what’s next.</em>]}
                className="font-display text-[clamp(2.4rem,1.2rem+5vw,6.4rem)] uppercase"
              />
              <span data-rule aria-hidden className="mx-auto mt-8 block h-px w-28 bg-gold" />
            </div>
          </div>
        </div>
      </SceneContainer>
      {/* Accessible, stacked version of all six reasons (visible on mobile, available to assistive tech everywhere). */}
      <div className="sr-only">
        <h3>Why choose SIGIRI LABS</h3>
        {list}
      </div>
    </>
  );
}
