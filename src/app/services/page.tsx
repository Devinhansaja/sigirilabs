import type { Metadata } from "next";
import Link from "next/link";
import { PageHero } from "@/components/layout/PageHero";
import { ServicesAccordion } from "@/components/home/ServicesAccordion";
import { stills } from "@/config/assets";

export const metadata: Metadata = {
  title: "Services",
  description: "Social media handling, video editing, Meta ads and web development by SIGIRI LABS.",
  alternates: { canonical: "/services" },
};

const process = [
  { n: "I", title: "Discover", text: "We learn your business, your audience and what success looks like for you." },
  { n: "II", title: "Plan", text: "A clear plan: content, campaigns or site structure, with timelines and a quote." },
  { n: "III", title: "Create", text: "Design, writing, editing and development — shared with you for feedback." },
  { n: "IV", title: "Launch", text: "Posts go live, ads start running, your website ships." },
  { n: "V", title: "Improve", text: "We report on results and keep improving what works." },
];

export default function ServicesPage() {
  return (
    <>
      <PageHero
        eyebrow="Services"
        title={
          <>
            Everything your brand
            <br />
            <em className="text-maroon">needs online.</em>
          </>
        }
        intro={<p>Four crafts under one roof — so your posts, videos, ads and website all speak with one voice.</p>}
        image={stills.summit}
        loop="summit"
      />

      <section className="mx-auto max-w-7xl px-6 py-20" aria-label="Our services">
        <ServicesAccordion />
      </section>

      <section className="bg-ink py-24 text-white" aria-labelledby="process">
        <div className="mx-auto max-w-7xl px-6">
          <p className="eyebrow !text-white/60">How we work</p>
          <h2 id="process" className="mt-4 font-display text-5xl">
            From first call to <em className="text-terracotta">results</em>.
          </h2>
          <ol className="mt-14 grid gap-px bg-white/15 sm:grid-cols-2 lg:grid-cols-5">
            {process.map((p) => (
              <li key={p.n} className="bg-ink p-7">
                <span className="font-display text-4xl text-white/50">{p.n}</span>
                <h3 className="mt-3 font-display text-2xl">{p.title}</h3>
                <p className="mt-2 text-sm leading-relaxed text-white/65">{p.text}</p>
              </li>
            ))}
          </ol>
        </div>
      </section>

      <section className="mx-auto flex max-w-7xl flex-col items-start justify-between gap-6 px-6 py-20 lg:flex-row lg:items-center">
        <h2 className="font-display text-4xl">Ready to start?</h2>
        <div className="flex flex-wrap gap-3">
          <Link href="/contact#inquiry" className="btn btn-primary">
            Get a Quote
          </Link>
          <Link href="/work" className="btn btn-ghost">
            See Our Work
          </Link>
        </div>
      </section>
    </>
  );
}
