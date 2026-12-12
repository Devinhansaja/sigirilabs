import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { lecturers, getLecturer, initials } from "@/config/lecturers";
import { getCourse } from "@/config/courses";
import { DemoNotice, Monogram } from "@/components/business/DemoNotice";

export function generateStaticParams() {
  return lecturers.map((l) => ({ slug: l.slug }));
}

export async function generateMetadata({ params }: PageProps<"/lecturers/[slug]">): Promise<Metadata> {
  const { slug } = await params;
  const l = getLecturer(slug);
  if (!l) return { title: "Lecturer not found" };
  return {
    title: l.name,
    description: l.shortBio,
    alternates: { canonical: `/lecturers/${l.slug}` },
    // Demo profiles should not be indexed.
    robots: l.isDemo ? { index: false, follow: true } : undefined,
  };
}

export default async function LecturerPage({ params }: PageProps<"/lecturers/[slug]">) {
  const { slug } = await params;
  const l = getLecturer(slug);
  if (!l) notFound();

  return (
    <article className="pt-[calc(var(--nav-h)+3rem)]">
      <div className="mx-auto max-w-7xl px-6">
        <nav aria-label="Breadcrumb" className="text-xs text-stone">
          <ol className="flex gap-2">
            <li>
              <Link href="/lecturers" className="link-underline">
                Lecturers
              </Link>
            </li>
            <li aria-hidden>/</li>
            <li aria-current="page">{l.name}</li>
          </ol>
        </nav>
        {l.isDemo && (
          <div className="mt-6 max-w-3xl">
            <DemoNotice>This is a placeholder profile. Real lecturer details will replace it once confirmed.</DemoNotice>
          </div>
        )}
      </div>
      <div className="mx-auto grid max-w-7xl gap-14 px-6 py-14 lg:grid-cols-[24rem_1fr]">
        <div className="relative aspect-[4/5] w-full">
          {l.photo ? (
            <Image src={l.photo} alt={`Portrait of ${l.name}`} fill priority sizes="24rem" className="object-cover" />
          ) : (
            <Monogram text={initials(l.name)} className="absolute inset-0" />
          )}
        </div>
        <div>
          <h1 className="font-display text-[clamp(2.6rem,1.8rem+3vw,4.8rem)]">{l.name}</h1>
          <p className="mt-2 text-stone">{l.title}</p>
          <span aria-hidden className="mt-8 block h-px w-24 bg-gold" />
          <div className="mt-8 space-y-4 leading-relaxed text-stone">
            {l.biography.map((p, i) => (
              <p key={i}>{p}</p>
            ))}
          </div>
          <dl className="mt-10 grid gap-8 sm:grid-cols-2">
            <div>
              <dt className="eyebrow">Qualifications</dt>
              <dd className="mt-2">
                <ul className="space-y-1">
                  {l.qualifications.map((q) => (
                    <li key={q}>{q}</li>
                  ))}
                </ul>
              </dd>
            </div>
            <div>
              <dt className="eyebrow">Experience</dt>
              <dd className="mt-2">{l.experience}</dd>
            </div>
            <div>
              <dt className="eyebrow">Areas of expertise</dt>
              <dd className="mt-2 flex flex-wrap gap-2">
                {l.expertise.map((e) => (
                  <span key={e} className="border border-line px-2.5 py-1 text-sm">
                    {e}
                  </span>
                ))}
              </dd>
            </div>
            <div>
              <dt className="eyebrow">Courses taught</dt>
              <dd className="mt-2">
                <ul className="space-y-1">
                  {l.courses.map((s) => {
                    const c = getCourse(s);
                    return c ? (
                      <li key={s}>
                        <Link href={`/courses/${s}`} className="link-underline">
                          {c.name}
                        </Link>
                      </li>
                    ) : null;
                  })}
                </ul>
              </dd>
            </div>
          </dl>
          <div className="mt-12 flex flex-wrap gap-3">
            <Link href="/contact" className="btn btn-primary">
              Ask about this lecturer&apos;s courses
            </Link>
            <Link href="/lecturers" className="btn btn-ghost">
              All lecturers
            </Link>
          </div>
        </div>
      </div>
    </article>
  );
}
