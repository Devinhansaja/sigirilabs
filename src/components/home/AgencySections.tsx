import Link from "next/link";
import { showreel, testimonials } from "@/config/portfolio";
import { VideoPlayer } from "@/components/portfolio/VideoPlayer";
import { ServicesAccordion } from "./ServicesAccordion";
import { WorkShowcase } from "./WorkShowcase";

const h2 = "mt-4 font-display text-[clamp(2.4rem,1.6rem+3vw,4.4rem)] leading-[1.02]";

/** Homepage, after the cinematic scenes: services → showreel → work → testimonials. */
export function AgencySections() {
  return (
    <>
      <section id="services" aria-labelledby="services-heading" className="relative z-10 bg-paper pb-24 pt-16 lg:pt-24">
        <div className="mx-auto max-w-7xl px-6">
          <div className="grid gap-6 lg:grid-cols-[1fr_1fr] lg:items-end">
            <div>
              <p className="eyebrow">06 / Services</p>
              <h2 id="services-heading" className={h2}>
                Everything your brand needs <em className="text-maroon">online</em>.
              </h2>
            </div>
            <p className="lede max-w-lg lg:justify-self-end">
              Four crafts under one roof — so your posts, videos, ads and website all speak with one voice.
            </p>
          </div>
          <div className="mt-14">
            <ServicesAccordion />
          </div>
        </div>
      </section>

      {showreel && (
        <section aria-labelledby="reel-heading" className="relative z-10 bg-ink py-20 text-white lg:py-28">
          <div className="mx-auto max-w-7xl px-6">
            <p className="eyebrow !text-sand">Showreel</p>
            <h2 id="reel-heading" className={`${h2} text-white`}>
              Play with <em className="text-sand">sound</em>.
            </h2>
            <div className="relative mt-10 aspect-video overflow-hidden">
              <VideoPlayer source={showreel} title="SIGIRI LABS showreel" />
            </div>
          </div>
        </section>
      )}

      <section id="work" aria-labelledby="work-heading" className="relative z-10 bg-ivory py-24">
        <div className="mx-auto max-w-7xl px-6">
          <div className="mb-10 flex flex-wrap items-end justify-between gap-6">
            <div>
              <p className="eyebrow">Our Work</p>
              <h2 id="work-heading" className={h2}>
                Work that <em className="text-terracotta">speaks</em>.
              </h2>
            </div>
            <Link href="/work" className="btn btn-ghost">
              View all work
            </Link>
          </div>
          <WorkShowcase />
        </div>
      </section>

      {testimonials.length > 0 && (
        <section aria-labelledby="testimonials-heading" className="relative z-10 bg-paper py-24">
          <div className="mx-auto max-w-7xl px-6">
            <p className="eyebrow">Testimonials</p>
            <h2 id="testimonials-heading" className={h2}>
              In our clients&apos; <em className="text-forest">words</em>.
            </h2>
            <ul className="mt-12 flex snap-x snap-mandatory gap-6 overflow-x-auto pb-4 [scrollbar-width:none]">
              {testimonials.map((t) => (
                <li key={t.name} className="w-[85vw] shrink-0 snap-start border-t border-gold pt-6 sm:w-[28rem]">
                  <blockquote className="font-display text-2xl leading-snug">“{t.quote}”</blockquote>
                  <p className="mt-5 text-sm font-semibold">{t.name}</p>
                  <p className="text-xs text-stone">{t.role}</p>
                </li>
              ))}
            </ul>
          </div>
        </section>
      )}
    </>
  );
}
