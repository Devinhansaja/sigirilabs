import { PageHero } from "./PageHero";
import { DemoNotice } from "@/components/business/DemoNotice";

/**
 * Legal pages intentionally contain NO invented legal text. Replace the body
 * with the organisation's reviewed policy before launch.
 */
export function LegalPlaceholder({ title }: { title: string }) {
  return (
    <>
      <PageHero eyebrow="Legal" title={title} />
      <section className="mx-auto max-w-3xl px-6 py-20">
        <DemoNotice>
          The {title.toLowerCase()} has not been published yet. It will appear here once it has been prepared and reviewed by SIGIRI LABS.
        </DemoNotice>
      </section>
    </>
  );
}
