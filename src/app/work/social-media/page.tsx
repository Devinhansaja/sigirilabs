import type { Metadata } from "next";
import Link from "next/link";
import { PageHero } from "@/components/layout/PageHero";
import { WorkTabs } from "@/components/portfolio/WorkTabs";
import { SocialList } from "@/components/portfolio/SocialList";
import { DemoNotice } from "@/components/business/DemoNotice";
import { socialProjects } from "@/config/portfolio";

export const metadata: Metadata = {
  title: "Social Media Handling",
  description: "Social media pages managed by SIGIRI LABS — content, design and community on Facebook, Instagram and TikTok.",
  alternates: { canonical: "/work/social-media" },
};

export default function SocialMediaPage() {
  return (
    <>
      <PageHero
        eyebrow="Social Media Handling"
        title={
          <>
            Pages that
            <br />
            <em className="text-maroon">keep growing.</em>
          </>
        }
        intro={<p>Content calendars, post design, captions and community replies — run every day so your brand stays present.</p>}
      />
      <WorkTabs />
      <section className="py-20" aria-label="Pages we manage">
        {socialProjects.some((p) => p.isDemo) && (
          <div className="mx-auto mb-16 max-w-7xl px-6">
            <DemoNotice>Items marked “Sample” are layout placeholders. Real pages we manage will replace them.</DemoNotice>
          </div>
        )}
        <SocialList projects={socialProjects} />
      </section>
      <section className="bg-ivory py-20">
        <div className="mx-auto flex max-w-7xl flex-col items-start justify-between gap-6 px-6 lg:flex-row lg:items-center">
          <h2 className="font-display text-4xl">Want us to handle your pages?</h2>
          <Link href="/contact?interest=Social%20Media%20Handling#inquiry" className="btn btn-primary">
            Get a quote
          </Link>
        </div>
      </section>
    </>
  );
}
