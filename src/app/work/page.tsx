import type { Metadata } from "next";
import Link from "next/link";
import { PageHero } from "@/components/layout/PageHero";
import { WorkTabs } from "@/components/portfolio/WorkTabs";
import { WorkShowcase } from "@/components/home/WorkShowcase";
import { stills } from "@/config/assets";

export const metadata: Metadata = {
  title: "Our Work",
  description: "Social media pages, edited videos, Meta ad campaigns and websites by SIGIRI LABS.",
  alternates: { canonical: "/work" },
};

export default function WorkPage() {
  return (
    <>
      <PageHero
        eyebrow="Our Work"
        title={
          <>
            Work that
            <br />
            <em className="text-terracotta">speaks.</em>
          </>
        }
        intro={<p>Pages we handle, videos we edit, campaigns we run and websites we build. Pick a service to filter.</p>}
        image={stills.king}
        loop="royal-innovator"
      />
      <WorkTabs />
      <section className="mx-auto max-w-7xl px-6 py-20" aria-label="All work">
        <WorkShowcase limit={48} />
      </section>
      <section className="bg-ivory py-24" aria-labelledby="work-cta">
        <div className="mx-auto flex max-w-7xl flex-col items-start justify-between gap-8 px-6 lg:flex-row lg:items-end">
          <h2 id="work-cta" className="max-w-2xl font-display text-[clamp(2.2rem,1.6rem+2.4vw,3.8rem)]">
            Want your brand here next?
          </h2>
          <Link href="/contact#inquiry" className="btn btn-primary">
            Start a project
          </Link>
        </div>
      </section>
    </>
  );
}
