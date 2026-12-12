import type { Metadata } from "next";
import Link from "next/link";
import Image from "next/image";
import { PageHero } from "@/components/layout/PageHero";
import { stills } from "@/config/assets";
import { hotspots } from "@/config/hotspots";

export const metadata: Metadata = {
  title: "About",
  description:
    "SIGIRI LABS connects knowledge, creativity and modern technology — inspired by the timeless ingenuity of Sri Lanka — to empower the next generation of innovators.",
  alternates: { canonical: "/about" },
};

const values = [
  { title: "Creativity", text: "We treat imagination as a discipline — something that can be practised, shared and grown." },
  { title: "Knowledge", text: "Depth before speed: strong foundations make every new technology easier to learn." },
  { title: "Innovation", text: "Ideas become valuable when they are made real. We learn by building." },
];

export default function AboutPage() {
  return (
    <>
      <PageHero
        eyebrow="About SIGIRI LABS"
        title={
          <>
            Ancient Intelligence.
            <br />
            <em className="text-maroon">Future Innovation.</em>
          </>
        }
        intro={
          <p>
            Inspired by the timeless ingenuity of Sri Lanka, SIGIRI LABS connects knowledge, creativity, and modern technology to empower the
            next generation of innovators.
          </p>
        }
        image={stills.rock}
      />

      <section className="mx-auto grid max-w-7xl gap-12 px-6 py-24 lg:grid-cols-2 lg:items-center" aria-labelledby="identity">
        <div className="feather relative aspect-video mix-blend-multiply">
          <Image src={stills.frescoes.src} alt={stills.frescoes.alt} fill sizes="(min-width:1024px) 50vw, 100vw" className="object-contain" />
        </div>
        <div>
          <p className="eyebrow">Our identity</p>
          <h2 id="identity" className="mt-4 font-display text-5xl">
            Rooted in Heritage. <em className="text-terracotta">Driven by Imagination.</em>
          </h2>
          <p className="lede mt-6">
            Great innovation begins with curiosity. Inspired by the artistic brilliance and timeless creativity of our heritage, we bring fresh
            perspectives to education, technology, and the digital world.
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
          <p className="eyebrow">The SIGIRI LABS advantage</p>
          <h2 id="why" className="mt-4 font-display text-5xl">
            Built beyond expectations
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
          <p className="mt-16 text-center font-display text-4xl uppercase">
            We don&apos;t just teach. <em className="text-maroon">We inspire what&apos;s next.</em>
          </p>
        </div>
      </section>

      <section className="mx-auto max-w-7xl px-6 py-24 text-center">
        <h2 className="font-display text-4xl">Begin your journey</h2>
        <div className="mt-8 flex flex-wrap justify-center gap-3">
          <Link href="/courses" className="btn btn-primary">
            Explore Courses
          </Link>
          <Link href="/contact" className="btn btn-ghost">
            Talk to Our Team
          </Link>
        </div>
      </section>
    </>
  );
}
