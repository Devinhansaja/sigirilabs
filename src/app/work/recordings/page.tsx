import type { Metadata } from "next";
import Link from "next/link";
import { PageHero } from "@/components/layout/PageHero";
import { WorkTabs } from "@/components/portfolio/WorkTabs";
import { RecordingsGallery } from "@/components/portfolio/RecordingsGallery";
import { DemoNotice } from "@/components/business/DemoNotice";
import { recordings } from "@/config/portfolio";
import { stills } from "@/config/assets";

export const metadata: Metadata = {
  title: "Lecture Recordings",
  description: "Recorded lectures and workshops from SIGIRI LABS courses.",
  alternates: { canonical: "/work/recordings" },
};

export default function RecordingsPage() {
  const hasDemo = recordings.some((r) => r.isDemo);
  return (
    <>
      <PageHero
        eyebrow="Lectures & Academy"
        title={
          <>
            Learn at
            <br />
            <em className="text-maroon">your own pace.</em>
          </>
        }
        intro={<p>Recordings from our lectures and workshops. Some sessions are public; full course recordings are shared with enrolled students.</p>}
        image={stills.classroom}
      />
      <WorkTabs />
      <section className="py-16" aria-label="Recordings">
        {hasDemo && (
          <div className="mx-auto mb-10 max-w-7xl px-6">
            <DemoNotice>Items marked “Sample” are placeholders. Real lecture recordings will replace them.</DemoNotice>
          </div>
        )}
        <RecordingsGallery recordings={recordings} />
      </section>
      <section className="bg-ivory py-20">
        <div className="mx-auto flex max-w-7xl flex-col items-start justify-between gap-6 px-6 lg:flex-row lg:items-center">
          <h2 className="font-display text-4xl">Want the full course?</h2>
          <div className="flex flex-wrap gap-3">
            <Link href="/courses" className="btn btn-primary">
              Explore courses
            </Link>
            <Link href="/lecturers" className="btn btn-ghost">
              Meet the lecturers
            </Link>
          </div>
        </div>
      </section>
    </>
  );
}
