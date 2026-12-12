import type { Metadata } from "next";
import Link from "next/link";
import { LoopVideo } from "@/components/effects/LoopVideo";
import { PageHero } from "@/components/layout/PageHero";
import { stills } from "@/config/assets";
import { hotspots } from "@/config/hotspots";
import { services } from "@/config/portfolio";

export const metadata: Metadata = {
  title: "About",
  description:
    "SIGIRI LABS is a Sri Lankan digital studio for social media handling, video editing, Meta ads and web development — ancient craft for modern brands.",
  alternates: { canonical: "/about" },
};

const values = [
  { title: "Strategy", text: "Every post, video and ad starts from a plan — who it is for, and what it should achieve." },
  { title: "Creative", text: "Work made to stop the scroll, crafted with the care of the people who painted Sigiriya." },
  { title: "Performance", text: "We measure what we make, learn from it, and make the next piece better." },
];

export default function AboutPage() {
  return (
    <>
      <PageHero
        eyebrow="About SIGIRI LABS"
        title={
          <>
            Ancient Craft.
            <br />
            <em className="text-maroon">Modern Brands.</em>
          </>
        }
        intro={
          <p>
            SIGIRI LABS is a Sri Lankan digital studio. We handle social media, edit videos, run Meta ads and build websites — one team for
            everything your brand does online.
          </p>
        }
        image={stills.rock}
        loop="sigiriya-rotation"
      />

      <section className="mx-auto grid max-w-7xl gap-12 px-6 py-24 lg:grid-cols-2 lg:items-center" aria-labelledby="identity">
        <div className="feather relative aspect-video">
          <LoopVideo src="/video/loop/frescoes.mp4" poster="/sequences/frescoes/poster.webp" alt={stills.frescoes.alt} sizes="(min-width:1024px) 50vw, 100vw" />
        </div>
        <div>
          <p className="eyebrow">Who we are</p>
          <h2 id="identity" className="mt-4 font-display text-5xl">
            Rooted in Heritage. <em className="text-terracotta">Built for Today.</em>
          </h2>
          <p className="lede mt-6">
            The fortress of Sigiriya was built with vision, patience and extraordinary craft. We named our studio after it because that is how
            we want to build brands: thoughtfully, beautifully, and to last.
          </p>
          <ul className="mt-10 grid gap-6 sm:grid-cols-3">
            {values.map((v) => (
              <li key={v.title} className="border-t border-gold pt-4">
                <h3 className="font-display text-2xl">{v.title}</h3>
                <p className="mt-2 text-sm leading-relaxed text-stone">{v.text}</p>
              </li>
            ))}
          </ul>
        </div>
      </section>

      <section className="bg-ivory py-24" aria-labelledby="why">
        <div className="mx-auto max-w-7xl px-6">
          <p className="eyebrow">Why SIGIRI LABS</p>
          <h2 id="why" className="mt-4 font-display text-5xl">
            Built like a fortress
          </h2>
          <ol className="mt-12 grid gap-px bg-line sm:grid-cols-2 lg:grid-cols-3">
            {hotspots.map((h) => (
              <li key={h.id} className="bg-ivory p-8">
                <span className="font-display text-4xl text-gold">{h.number}</span>
                <h3 className="mt-3 font-display text-2xl">{h.title}</h3>
                <p className="mt-2 text-sm leading-relaxed text-stone">{h.body}</p>
              </li>
            ))}
          </ol>
        </div>
      </section>

      <section className="mx-auto max-w-7xl px-6 py-24" aria-labelledby="what">
        <p className="eyebrow">What we do</p>
        <h2 id="what" className="mt-4 font-display text-5xl">
          Four crafts. <em className="text-maroon">One studio.</em>
        </h2>
        <ul className="mt-12 grid gap-px bg-line sm:grid-cols-2 lg:grid-cols-4">
          {services.map((s) => (
            <li key={s.id} className="bg-paper">
              <Link href={s.href} className="group block h-full p-8 hover:bg-ivory">
                <span className="font-display text-4xl text-gold">{s.number}</span>
                <h3 className="mt-3 font-display text-2xl group-hover:text-maroon">{s.title}</h3>
                <p className="mt-2 text-sm leading-relaxed text-stone">{s.tagline}</p>
              </Link>
            </li>
          ))}
        </ul>
        <div className="mt-16 flex flex-wrap justify-center gap-3">
          <Link href="/services" className="btn btn-primary">
            Our Services
          </Link>
          <Link href="/contact#inquiry" className="btn btn-ghost">
            Start a Project
          </Link>
        </div>
      </section>
    </>
  );
}
