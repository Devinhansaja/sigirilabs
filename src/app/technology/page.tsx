import type { Metadata } from "next";
import Link from "next/link";
import { PageHero } from "@/components/layout/PageHero";
import { DemoNotice } from "@/components/business/DemoNotice";
import { stills } from "@/config/assets";
import { courseCategories, courses } from "@/config/courses";

export const metadata: Metadata = {
  title: "Technology & Innovation",
  description:
    "Timeless wisdom, modern possibilities. Explore the technology learning areas at SIGIRI LABS — from artificial intelligence to creative technologies.",
  alternates: { canonical: "/technology" },
};

const blurbs: Record<string, string> = {
  "Artificial Intelligence": "Understand how intelligent systems learn, where they help, and how to use them responsibly.",
  "Software Development": "Programming foundations, problem solving and the everyday tools of professional developers.",
  "Web Technologies": "Build accessible, fast and beautiful experiences for the open web.",
  "Digital Innovation": "Turn ideas into digital products through research, prototyping and iteration.",
  "Creative Technologies": "Where art meets code — visual design, motion and interactive media.",
  "Practical Skills": "Everyday digital confidence for study, work and life.",
};

export default function TechnologyPage() {
  return (
    <>
      <PageHero
        eyebrow="Technology & Innovation"
        title={
          <>
            Timeless Wisdom.
            <br />
            <em className="text-maroon">Modern Possibilities.</em>
          </>
        }
        intro={
          <p>
            The greatest minds of the past built extraordinary possibilities with the knowledge of their time. At SIGIRI LABS, we explore how
            modern technology can shape the possibilities of tomorrow.
          </p>
        }
        image={stills.king}
      />
      <section className="mx-auto max-w-7xl px-6 py-24" aria-labelledby="areas">
        <h2 id="areas" className="font-display text-5xl">
          Learning areas
        </h2>
        <div className="mt-6 max-w-3xl">
          <DemoNotice>These are example learning areas. Confirmed course availability will be published on the courses page.</DemoNotice>
        </div>
        <ul className="mt-12 grid gap-px bg-line md:grid-cols-2 lg:grid-cols-3">
          {courseCategories.map((c, i) => {
            const count = courses.filter((x) => x.category === c).length;
            return (
              <li key={c} className="flex flex-col bg-paper p-8">
                <span className="text-[0.62rem] font-semibold tracking-[0.28em] text-gold-deep">{String(i + 1).padStart(2, "0")}</span>
                <h3 className="mt-3 font-display text-3xl">{c}</h3>
                <p className="mt-3 flex-1 text-sm leading-relaxed text-stone">{blurbs[c]}</p>
                {count > 0 && (
                  <Link href={`/courses?category=${encodeURIComponent(c)}`} className="link-underline mt-6 self-start text-xs font-semibold uppercase tracking-[0.18em]">
                    View sample courses →
                  </Link>
                )}
              </li>
            );
          })}
        </ul>
      </section>
    </>
  );
}
