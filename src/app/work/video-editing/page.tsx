import type { Metadata } from "next";
import Link from "next/link";
import { PageHero } from "@/components/layout/PageHero";
import { WorkTabs } from "@/components/portfolio/WorkTabs";
import { VideoGallery } from "@/components/portfolio/VideoGallery";
import { VideoPlayer } from "@/components/portfolio/VideoPlayer";
import { DemoNotice } from "@/components/business/DemoNotice";
import { showreel, videoWorks } from "@/config/portfolio";

export const metadata: Metadata = {
  title: "Video Editing",
  description: "Reels, ad videos, YouTube edits and event highlights edited by SIGIRI LABS.",
  alternates: { canonical: "/work/video-editing" },
};

export default function VideoEditingPage() {
  return (
    <>
      <PageHero
        eyebrow="Video Editing"
        title={
          <>
            Stories cut to
            <br />
            <em className="text-maroon">stop the scroll.</em>
          </>
        }
        intro={<p>Reels, TikToks, ad videos, YouTube edits and event highlights — with motion text, colour, sound and subtitles.</p>}
      />
      <WorkTabs />
      {showreel && (
        <section className="mx-auto max-w-7xl px-6 pt-16" aria-label="Showreel">
          <div className="relative aspect-video overflow-hidden">
            <VideoPlayer source={showreel} title="SIGIRI LABS showreel" />
          </div>
        </section>
      )}
      <section className="py-16" aria-label="Videos">
        {videoWorks.some((v) => v.isDemo) && (
          <div className="mx-auto mb-10 max-w-7xl px-6">
            <DemoNotice>Items marked “Sample” are layout placeholders. Real edits will replace them.</DemoNotice>
          </div>
        )}
        <VideoGallery videos={videoWorks} />
      </section>
      <section className="bg-ivory py-20">
        <div className="mx-auto flex max-w-7xl flex-col items-start justify-between gap-6 px-6 lg:flex-row lg:items-center">
          <h2 className="font-display text-4xl">Have footage that needs editing?</h2>
          <Link href="/contact?interest=Video%20Editing#inquiry" className="btn btn-primary">
            Get a quote
          </Link>
        </div>
      </section>
    </>
  );
}
