import type { Metadata } from "next";
import Link from "next/link";
import { PageHero } from "@/components/layout/PageHero";
import { WorkTabs } from "@/components/portfolio/WorkTabs";
import { stills } from "@/config/assets";
import { metaAds, recordings, services, websites } from "@/config/portfolio";

export const metadata: Metadata = {
  title: "Our Work",
  description:
    "SIGIRI LABS is a social media, Meta ads and web development studio — and an academy. See our ad campaigns, the websites we have built and our lecture recordings.",
  alternates: { canonical: "/work" },
};

const counts: Record<string, number> = {
  social: metaAds.filter((a) => !a.isDemo).length,
  web: websites.filter((w) => !w.isDemo).length,
  academy: recordings.filter((r) => !r.isDemo).length,
};

export default function WorkPage() {
  return (
    <>
      <PageHero
        eyebrow="Studio & Academy"
        title={
          <>
            We build it.
            <br />
            <em className="text-terracotta">We teach it.</em>
          </>
        }
        intro={
          <p>
            SIGIRI LABS manages social media and runs Meta ad campaigns, designs and develops websites, and lectures in the same skills. This is
            the work behind it.
          </p>
        }
        image={stills.king}
      />
      <WorkTabs />

      <section className="mx-auto max-w-7xl px-6 py-24" aria-labelledby="services-heading">
        <p className="eyebrow">What we do</p>
        <h2 id="services-heading" className="mt-4 font-display text-[clamp(2.4rem,1.6rem+3vw,4.4rem)]">
          Three crafts, <em className="text-forest">one studio</em>.
        </h2>
        <ul className="mt-14 grid gap-px bg-line md:grid-cols-3">
          {services.map((s) => (
            <li key={s.id} className="group flex flex-col bg-paper p-8 lg:p-10">
              <span className="font-display text-5xl text-gold">{s.number}</span>
              <h3 className="mt-4 font-display text-3xl leading-tight">{s.title}</h3>
              <p className="mt-3 flex-1 text-sm leading-relaxed text-stone">{s.body}</p>
              <p className="mt-6 text-xs uppercase tracking-[0.18em] text-stone">
                {counts[s.id] > 0 ? `${counts[s.id]} published` : "Portfolio being added"}
              </p>
              <Link href={s.href} className="btn btn-primary mt-6 self-start">
                {s.cta}
              </Link>
            </li>
          ))}
        </ul>
      </section>

      <section className="bg-ivory py-24" aria-labelledby="work-cta">
        <div className="mx-auto flex max-w-7xl flex-col items-start justify-between gap-8 px-6 lg:flex-row lg:items-end">
          <div>
            <p className="eyebrow">Work with us</p>
            <h2 id="work-cta" className="mt-4 max-w-2xl font-display text-[clamp(2.2rem,1.6rem+2.4vw,3.8rem)]">
              Need ads, a website or training for your team?
            </h2>
          </div>
          <Link href="/contact?interest=General%20inquiry#inquiry" className="btn btn-primary">
            Start a project
          </Link>
        </div>
      </section>
    </>
  );
}
