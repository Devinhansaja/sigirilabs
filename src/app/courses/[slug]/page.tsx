import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { courses, getCourse, TBC } from "@/config/courses";
import { getLecturer, initials } from "@/config/lecturers";
import { brand } from "@/config/brand";
import { DemoNotice, Monogram } from "@/components/business/DemoNotice";

export function generateStaticParams() {
  return courses.map((c) => ({ slug: c.slug }));
}

export async function generateMetadata({ params }: PageProps<"/courses/[slug]">): Promise<Metadata> {
  const { slug } = await params;
  const c = getCourse(slug);
  if (!c) return { title: "Course not found" };
  return {
    title: c.name,
    description: c.summary,
    alternates: { canonical: `/courses/${c.slug}` },
    openGraph: { title: `${c.name} — ${brand.name}`, description: c.summary, images: [{ url: c.image.replace("-800", "-1600"), alt: c.imageAlt }] },
  };
}

export default async function CoursePage({ params }: PageProps<"/courses/[slug]">) {
  const { slug } = await params;
  const c = getCourse(slug);
  if (!c) notFound();
  const lecturer = c.lecturer ? getLecturer(c.lecturer) : null;

  // Structured data only for confirmed (non-demo) courses with real content.
  const jsonLd = !c.isDemo
    ? {
        "@context": "https://schema.org",
        "@type": "Course",
        name: c.name,
        description: c.summary,
        provider: { "@type": "EducationalOrganization", name: brand.name, sameAs: brand.siteUrl },
      }
    : null;

  const facts: [string, string][] = [
    ["Duration", c.duration ?? TBC],
    ["Schedule", c.schedule ?? TBC],
    ["Level", c.level],
    ["Delivery", c.delivery ?? TBC],
    ["Fee", c.fee ?? TBC],
  ];

  const enrolHref = `/contact?interest=${encodeURIComponent(c.category)}&course=${c.slug}#inquiry`;

  return (
    <article>
      {jsonLd && <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />}
      <header className="pt-[calc(var(--nav-h)+3rem)]">
        <div className="mx-auto grid max-w-7xl gap-10 px-6 pb-14 lg:grid-cols-[1.2fr_1fr] lg:items-center">
          <div>
            <nav aria-label="Breadcrumb" className="text-xs text-stone">
              <ol className="flex gap-2">
                <li>
                  <Link href="/courses" className="link-underline">
                    Courses
                  </Link>
                </li>
                <li aria-hidden>/</li>
                <li aria-current="page">{c.category}</li>
              </ol>
            </nav>
            <h1 className="mt-6 font-display text-[clamp(2.6rem,1.8rem+3.4vw,5rem)]">{c.name}</h1>
            <p className="lede mt-6 max-w-xl">{c.summary}</p>
            <div className="mt-8 flex flex-wrap gap-3">
              <Link href={enrolHref} className="btn btn-primary">
                Enquire to Enroll
              </Link>
              <Link href="/courses" className="btn btn-ghost">
                All courses
              </Link>
            </div>
          </div>
          <div className="feather relative aspect-video mix-blend-multiply">
            <Image src={c.image.replace("-800", "-1600")} alt={c.imageAlt} fill priority sizes="(min-width:1024px) 45vw, 100vw" className="object-contain" />
          </div>
        </div>
        {c.isDemo && (
          <div className="mx-auto max-w-7xl px-6 pb-8">
            <DemoNotice>This is a sample course page. Content, schedule and fees are placeholders until confirmed.</DemoNotice>
          </div>
        )}
        <div className="heritage-rule" aria-hidden />
      </header>

      <div className="mx-auto grid max-w-7xl gap-16 px-6 py-20 lg:grid-cols-[1fr_20rem]">
        <div className="space-y-16">
          <section aria-labelledby="overview">
            <h2 id="overview" className="font-display text-4xl">
              Course overview
            </h2>
            <div className="mt-5 space-y-4 leading-relaxed text-stone">
              {c.overview.map((p, i) => (
                <p key={i}>{p}</p>
              ))}
            </div>
          </section>

          <section aria-labelledby="outcomes">
            <h2 id="outcomes" className="font-display text-4xl">
              Learning outcomes
            </h2>
            <ul className="mt-5 grid gap-3 sm:grid-cols-2">
              {c.outcomes.map((o) => (
                <li key={o} className="flex gap-3 border-t border-line pt-3 text-sm">
                  <span aria-hidden className="mt-1.5 h-1.5 w-1.5 shrink-0 rotate-45 bg-gold" />
                  {o}
                </li>
              ))}
            </ul>
          </section>

          <section aria-labelledby="curriculum">
            <h2 id="curriculum" className="font-display text-4xl">
              Curriculum
            </h2>
            <ol className="mt-5 divide-y divide-line border-y border-line">
              {c.curriculum.map((m, i) => (
                <li key={m.title}>
                  <details className="group py-5">
                    <summary className="flex cursor-pointer list-none items-baseline gap-4">
                      <span className="text-[0.62rem] font-semibold tracking-[0.24em] text-gold-deep">MODULE {String(i + 1).padStart(2, "0")}</span>
                      <span className="font-display text-2xl">{m.title}</span>
                      <span aria-hidden className="ml-auto transition-transform group-open:rotate-45">
                        +
                      </span>
                    </summary>
                    <ul className="mt-3 space-y-1 pl-24 text-sm text-stone">
                      {m.topics.map((t) => (
                        <li key={t}>{t}</li>
                      ))}
                    </ul>
                  </details>
                </li>
              ))}
            </ol>
          </section>

          <section aria-labelledby="requirements">
            <h2 id="requirements" className="font-display text-4xl">
              Course requirements
            </h2>
            <ul className="mt-5 list-inside list-disc space-y-1 text-sm text-stone">
              {c.requirements.map((r) => (
                <li key={r}>{r}</li>
              ))}
            </ul>
          </section>

          <section aria-labelledby="enroll">
            <h2 id="enroll" className="font-display text-4xl">
              Enrollment process
            </h2>
            <ol className="mt-5 space-y-4">
              {c.enrollment.map((s, i) => (
                <li key={s} className="flex gap-4">
                  <span className="grid h-8 w-8 shrink-0 place-items-center rounded-full border border-gold font-display text-gold">{i + 1}</span>
                  <span className="pt-1 text-sm">{s}</span>
                </li>
              ))}
            </ol>
          </section>

          <section aria-labelledby="faq">
            <h2 id="faq" className="font-display text-4xl">
              Frequently asked questions
            </h2>
            <dl className="mt-5 divide-y divide-line border-y border-line">
              {c.faq.map((f) => (
                <div key={f.q} className="py-5">
                  <dt className="font-semibold">{f.q}</dt>
                  <dd className="mt-2 text-sm leading-relaxed text-stone">{f.a}</dd>
                </div>
              ))}
            </dl>
          </section>
        </div>

        <aside className="space-y-10 lg:sticky lg:top-[calc(var(--nav-h)+2rem)] lg:self-start">
          <section aria-labelledby="facts" className="border border-line p-6">
            <h2 id="facts" className="eyebrow">
              Duration, schedule &amp; fees
            </h2>
            <dl className="mt-4 space-y-3 text-sm">
              {facts.map(([k, v]) => (
                <div key={k} className="flex justify-between gap-4 border-b border-line pb-2">
                  <dt className="text-stone">{k}</dt>
                  <dd className={`text-right ${v === TBC ? "text-stone" : ""}`}>{v}</dd>
                </div>
              ))}
            </dl>
            <Link href={enrolHref} className="btn btn-primary mt-6 w-full justify-center">
              Enquire to Enroll
            </Link>
          </section>

          {lecturer && (
            <section aria-labelledby="lecturer" className="border border-line">
              <Monogram text={initials(lecturer.name)} className="relative aspect-[16/9]" />
              <div className="p-6">
                <h2 id="lecturer" className="eyebrow">
                  Lecturer
                </h2>
                <p className="mt-2 font-display text-2xl">{lecturer.name}</p>
                <p className="text-sm text-stone">{lecturer.title}</p>
                <Link href={`/lecturers/${lecturer.slug}`} className="link-underline mt-4 inline-block text-xs font-semibold uppercase tracking-[0.18em]">
                  View profile →
                </Link>
              </div>
            </section>
          )}
        </aside>
      </div>
    </article>
  );
}
