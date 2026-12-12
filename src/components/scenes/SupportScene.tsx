"use client";

import Image from "next/image";
import Link from "next/link";
import { useLayoutEffect, useRef } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { ScrollSequence, type ScrollSequenceHandle } from "@/components/engine/ScrollSequence";
import { reveal } from "@/components/engine/SceneTransition";
import { useEngine } from "@/components/engine/AnimationEngine";
import { stills } from "@/config/assets";
import { whatsappLink } from "@/config/contact";
import { ContactForm } from "@/components/business/ContactForm";
import { SceneCopy, Arrow } from "./SceneCopy";

/**
 * SCENE 07 — CONTACT, GUIDANCE AND ENROLLMENT.
 *
 * The guide character lives in a sticky left column; his welcoming hand gesture
 * is scrubbed by the section's scroll progress. The form sits in normal flow on
 * the right (no pinning around form fields, so typing and scrolling never conflict).
 */
export function SupportScene() {
  const { reduced, hydrated, scrollTo } = useEngine();
  const section = useRef<HTMLElement>(null);
  const seq = useRef<ScrollSequenceHandle>(null);
  const copy = useRef<HTMLDivElement>(null);
  const wa = whatsappLink();

  useLayoutEffect(() => {
    if (!hydrated || reduced || !section.current) return;
    const ctx = gsap.context(() => {
      ScrollTrigger.create({
        trigger: section.current,
        start: "top 75%",
        end: "bottom bottom",
        scrub: true,
        onUpdate: (self) => seq.current?.setProgress(self.progress),
      });
      const c = copy.current!;
      const tl = gsap.timeline({ scrollTrigger: { trigger: c, start: "top 85%", end: "top 35%", scrub: true } });
      reveal.fadeUp(tl, c.querySelectorAll("[data-eyebrow]"), 0, 0.2);
      reveal.lines(tl, c.querySelectorAll("[data-line]"), 0.1, 0.35);
      reveal.rule(tl, c.querySelectorAll("[data-rule]"), 0.4, 0.3);
      reveal.mask(tl, c.querySelectorAll("[data-body]"), 0.5, 0.3);
      reveal.fadeUp(tl, c.querySelectorAll("[data-cta] > *"), 0.7, 0.3, 0.05);
    }, section);
    return () => ctx.revert();
  }, [hydrated, reduced]);

  const talk = () => {
    const el = document.getElementById("inquiry");
    if (el) {
      scrollTo(el, { offset: -100 });
      setTimeout(() => el.querySelector<HTMLElement>("input")?.focus({ preventScroll: true }), reduced ? 0 : 1200);
    }
  };

  return (
    <section ref={section} id="contact" data-scene-anchor="contact" aria-labelledby="contact-heading" className="relative z-10 bg-paper">
      <div className="mx-auto grid max-w-[96rem] grid-cols-1 lg:grid-cols-2">
        <div className="relative h-[56svh] min-w-0 lg:h-auto">
          <div className="sticky top-0 flex h-[56svh] items-end justify-center pt-[var(--nav-h)] lg:items-center lg:pt-0 overflow-hidden lg:h-svh">
            {reduced ? (
              <Image src={stills.support.src} alt={stills.support.alt} width={1600} height={900} className="h-auto w-full" />
            ) : (
              <ScrollSequence
                ref={seq}
                sequence="support-character"
                label="A smiling guide character wearing a headset opens his hand in a welcoming gesture as you scroll"
                className="feather aspect-video w-[125vw] max-w-none shrink-0 lg:w-[64vw]"
              />
            )}
          </div>
        </div>

        <div className="min-w-0 px-6 pb-24 pt-4 lg:px-[5vw] lg:pb-32 lg:pt-[22vh]">
          <SceneCopy
            ref={copy}
            eyebrow="07 / Let’s Work Together"
            headingId="contact-heading"
            lines={["Your Brand’s Next", <em key="b" className="text-maroon">Chapter Starts Here.</em>]}
            body={
              <p>
                Tell us about your brand — whether you need your pages handled, videos edited, ads running or a new website, we&apos;ll
                put together the right plan.
              </p>
            }
          >
            <Link href="/services" className="btn btn-primary">
              Our Services <Arrow />
            </Link>
            {wa ? (
              <a href={wa} target="_blank" rel="noopener noreferrer" className="btn btn-ghost">
                Talk to Our Team
              </a>
            ) : (
              <button type="button" onClick={talk} className="btn btn-ghost">
                Talk to Our Team
              </button>
            )}
            <button type="button" onClick={talk} className="btn btn-ghost">
              Get a Quote
            </button>
          </SceneCopy>

          <div id="inquiry" className="mt-20 scroll-mt-28 border-t border-line pt-12">
            <h3 className="font-display text-3xl">Start a project</h3>
            <p className="mt-2 text-sm text-stone">Tell us what you need — we&apos;ll reply with a plan and a quote.</p>
            <div className="mt-10">
              <ContactForm />
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
