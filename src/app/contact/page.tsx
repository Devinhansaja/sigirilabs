import type { Metadata } from "next";
import { PageHero } from "@/components/layout/PageHero";
import { ContactForm } from "@/components/business/ContactForm";
import { stills } from "@/config/assets";
import { contact, whatsappLink } from "@/config/contact";

export const metadata: Metadata = {
  title: "Contact & Enrollment",
  description: "Have a question about your learning journey? Connect with the SIGIRI LABS team and discover your next step.",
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
        eyebrow="Your journey starts here"
        title={
          <>
            Your Future
            <br />
            <em className="text-maroon">Begins Here.</em>
          </>
        }
        intro={
          <p>
            Have a question about your learning journey? Explore your options, connect with our team, and discover your next step with SIGIRI
            LABS.
          </p>
        }
        image={stills.support}
      />
      <section className="mx-auto grid max-w-7xl gap-16 px-6 py-20 lg:grid-cols-[1fr_22rem]">
        <div id="inquiry" className="scroll-mt-28">
          <h2 className="font-display text-4xl">Send an inquiry</h2>
          <p className="mt-2 text-sm text-stone">Tell us what you would like to learn — we&apos;ll help you find your next step.</p>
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
