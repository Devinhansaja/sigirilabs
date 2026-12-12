import type { Metadata } from "next";
import Link from "next/link";
import { PageHero } from "@/components/layout/PageHero";
import { WorkTabs } from "@/components/portfolio/WorkTabs";
import { AdsGallery } from "@/components/portfolio/AdsGallery";
import { DemoNotice } from "@/components/business/DemoNotice";
import { metaAds } from "@/config/portfolio";

export const metadata: Metadata = {
  title: "Meta Ads & Social Media",
  description: "Facebook and Instagram ad creatives and social media campaigns by SIGIRI LABS.",
  alternates: { canonical: "/work/meta-ads" },
};

export default function MetaAdsPage() {
  const hasDemo = metaAds.some((a) => a.isDemo);
  return (
    <>
      <PageHero
        eyebrow="Social Media & Meta Ads"
        title={
          <>
            Scroll-stopping
            <br />
            <em className="text-terracotta">campaigns.</em>
          </>
        }
        intro={
          <p>
            Strategy, creative and campaign management on Facebook and Instagram — feed posts, reels, stories and lead campaigns, designed for
            the people you want to reach.
          </p>
        }
      />
      <WorkTabs />
      <section className="py-16" aria-label="Ad creatives">
        {hasDemo && (
          <div className="mx-auto mb-10 max-w-7xl px-6">
            <DemoNotice>Items marked “Sample” are layout placeholders. Real campaigns and creatives will replace them.</DemoNotice>
          </div>
        )}
        <AdsGallery ads={metaAds} />
      </section>
      <section className="bg-ivory py-20">
        <div className="mx-auto flex max-w-7xl flex-col items-start justify-between gap-6 px-6 lg:flex-row lg:items-center">
          <h2 className="font-display text-4xl">Want a campaign like this?</h2>
          <Link href="/contact?interest=Social%20Media%20%26%20Meta%20Ads#inquiry" className="btn btn-primary">
            Talk to us about ads
          </Link>
        </div>
      </section>
    </>
  );
}
