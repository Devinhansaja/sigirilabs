import type { Metadata } from "next";
import { PageHero } from "@/components/layout/PageHero";
import { ContactForm } from "@/components/business/ContactForm";
import { stills } from "@/config/assets";
import { contact, whatsappLink } from "@/config/contact";

export const metadata: Metadata = {
  title: "Contact & Enrollment",
  description: "Start a project with SIGIRI LABS — social media handling, video editing, Meta ads and web development.",
  alternates: { canonical: "/contact" },
};

export default function ContactPage() {
  const wa = whatsappLink();
  const details = [
    contact.email && { label: "Email", value: contact.email, href: `mailto:${contact.email}` },
    contact.phone && { label: "Phone", value: contact.phone, href: `tel:${contact.phone.replace(/\s/g, "")}` },
    contact.address && { label: "Address", value: contact.address },
    contact.openingHours && { label: "Hours", value: contact.openingHours },
  ].filter(Boolean) as { label: string; value: string; href?: string }[];

  return (
    <>
      <PageHero
        eyebrow="Let’s work together"
        title={
          <>
            Your Brand&apos;s Next
            <br />
            <em className="text-maroon">Chapter Starts Here.</em>
          </>
        }
        intro={
          <p>
            Need your pages handled, videos edited, ads running or a new website? Tell us about your brand and we&apos;ll put together the right
            plan.
          </p>
        }
        image={stills.support}
        loop="support-character"
      />
      <section className="mx-auto grid max-w-7xl gap-16 px-6 py-20 lg:grid-cols-[1fr_22rem]">
        <div id="inquiry" className="scroll-mt-28">
          <h2 className="font-display text-4xl">Start a project</h2>
          <p className="mt-2 text-sm text-stone">Tell us what you need — we&apos;ll reply with a plan and a quote.</p>
          <div className="mt-10">
            <ContactForm />
          </div>
        </div>
        <aside className="space-y-8">
          {details.length > 0 && (
            <dl className="space-y-4">
              {details.map((d) => (
                <div key={d.label}>
                  <dt className="eyebrow">{d.label}</dt>
                  <dd className="mt-1">
                    {d.href ? (
                      <a href={d.href} className="link-underline">
                        {d.value}
                      </a>
                    ) : (
                      d.value
                    )}
                  </dd>
                </div>
              ))}
            </dl>
          )}
          {wa && (
            <a href={wa} target="_blank" rel="noopener noreferrer" className="btn btn-ghost w-full justify-center">
              Chat on WhatsApp
            </a>
          )}
          {!details.length && !wa && (
            <p className="text-sm text-stone">Additional contact channels will be listed here once confirmed.</p>
          )}
        </aside>
      </section>
    </>
  );
}
