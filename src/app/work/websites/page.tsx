import type { Metadata } from "next";
import Link from "next/link";
import { PageHero } from "@/components/layout/PageHero";
import { WorkTabs } from "@/components/portfolio/WorkTabs";
import { WebsiteList } from "@/components/portfolio/WebsiteList";
import { DemoNotice } from "@/components/business/DemoNotice";
import { websites } from "@/config/portfolio";

export const metadata: Metadata = {
  title: "Websites We've Built",
  description: "Websites and web applications designed and developed by SIGIRI LABS.",
  alternates: { canonical: "/work/websites" },
};

export default function WebsitesPage() {
  const hasDemo = websites.some((w) => w.isDemo);
  return (
    <>
      <PageHero
        eyebrow="Web Development"
        title={
          <>
            Websites that
            <br />
            <em className="text-forest">work hard.</em>
          </>
        }
        intro={<p>From business websites and landing pages to custom web apps — designed, built and launched by our team.</p>}
      />
      <WorkTabs />
      <section className="py-20" aria-label="Website projects">
        {hasDemo && (
          <div className="mx-auto mb-16 max-w-7xl px-6">
            <DemoNotice>Projects marked “Sample” are layout placeholders. Real client projects will replace them.</DemoNotice>
          </div>
        )}
        <WebsiteList sites={websites} />
      </section>
      <section className="bg-ivory py-20">
        <div className="mx-auto flex max-w-7xl flex-col items-start justify-between gap-6 px-6 lg:flex-row lg:items-center">
          <h2 className="font-display text-4xl">Need a website?</h2>
          <Link href="/contact?interest=Web%20Development#inquiry" className="btn btn-primary">
            Start your website
          </Link>
        </div>
      </section>
    </>
  );
}
