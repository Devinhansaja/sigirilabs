"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { brand } from "@/config/brand";
import { contact, whatsappLink } from "@/config/contact";
import { services } from "@/config/portfolio";
import { useEngine } from "@/components/engine/AnimationEngine";
import { Wordmark } from "./Wordmark";
import { BrahmiMark } from "@/components/effects/Brahmi";

export function Footer() {
  const { scrollTo } = useEngine();
  const wa = whatsappLink();
  const year = 2026;
  const pathname = usePathname();
  if (pathname.startsWith("/admin")) return null;

  const col = "text-[0.62rem] font-semibold uppercase tracking-[0.28em] text-gold-deep";
  const link = "link-underline text-sm text-ink";

  return (
    <footer className="relative z-10 overflow-hidden bg-ivory">
      <div className="heritage-rule" aria-hidden />
      {/* Brahmi inscription band, like the lettering on the Mirror Wall */}
      <div className="border-b border-line py-6 text-center">
        <BrahmiMark repeat={3} className="text-[clamp(1.4rem,1rem+2vw,2.8rem)]" />
        <p className="mt-2 text-[0.6rem] font-semibold uppercase tracking-[0.3em] text-stone">“Sigiri” in Brahmi script</p>
      </div>
      <div className="mx-auto max-w-[96rem] px-6 pb-10 pt-20 lg:px-10">
        <div className="grid gap-14 lg:grid-cols-[1.4fr_1fr_1fr_1fr_1fr]">
          <div>
            <Wordmark className="h-8" />
            <p className="mt-6 font-display text-2xl text-stone">{brand.tagline}</p>
            {(contact.email || contact.phone || contact.address) && (
              <address className="mt-6 space-y-1 text-sm not-italic text-stone">
                {contact.email && (
                  <a href={`mailto:${contact.email}`} className="link-underline block">
                    {contact.email}
                  </a>
                )}
                {contact.phone && (
                  <a href={`tel:${contact.phone.replace(/\s/g, "")}`} className="link-underline block">
                    {contact.phone}
                  </a>
                )}
                {contact.address && <span className="block">{contact.address}</span>}
              </address>
            )}
          </div>

          <nav aria-label="Quick links">
            <h2 className={col}>Quick Links</h2>
            <ul className="mt-5 space-y-2.5">
              {[
                ["Home", "/"],
                ["About", "/about"],
                ["Services", "/services"],
                ["Our Work", "/work"],
                ["Contact", "/contact"],
              ].map(([l, h]) => (
                <li key={h}>
                  <Link href={h} className={link}>
                    {l}
                  </Link>
                </li>
              ))}
            </ul>
          </nav>

          <nav aria-label="Services">
            <h2 className={col}>Services</h2>
            <ul className="mt-5 space-y-2.5">
              {services.map((s) => (
                <li key={s.id}>
                  <Link href={s.href} className={link}>
                    {s.title}
                  </Link>
                </li>
              ))}
            </ul>
          </nav>

          <nav aria-label="Our work">
            <h2 className={col}>Our Work</h2>
            <ul className="mt-5 space-y-2.5">
              {[
                ["Social Media", "/work/social-media"],
                ["Video Editing", "/work/video-editing"],
                ["Meta Ads", "/work/meta-ads"],
                ["Websites", "/work/websites"],
              ].map(([l, h]) => (
                <li key={h}>
                  <Link href={h} className={link}>
                    {l}
                  </Link>
                </li>
              ))}
            </ul>
          </nav>

          <div>
            <h2 className={col}>Contact</h2>
            <ul className="mt-5 space-y-2.5">
              <li>
                <Link href="/contact" className={link}>
                  Start a project
                </Link>
              </li>
              {wa && (
                <li>
                  <a href={wa} target="_blank" rel="noopener noreferrer" className={link}>
                    WhatsApp
                  </a>
                </li>
              )}
            </ul>
            {contact.social.length > 0 && (
              <>
                <h2 className={`${col} mt-8`}>Follow</h2>
                <ul className="mt-4 flex flex-wrap gap-4">
                  {contact.social.map((s) => (
                    <li key={s.href}>
                      <a href={s.href} target="_blank" rel="noopener noreferrer" className={link}>
                        {s.label}
                      </a>
                    </li>
                  ))}
                </ul>
              </>
            )}
          </div>
        </div>

        <div className="mt-20 flex flex-col-reverse items-start justify-between gap-6 border-t border-line pt-8 text-xs text-stone sm:flex-row sm:items-center">
          <p>
            © {year} {brand.name}. All rights reserved.
          </p>
          <ul className="flex gap-6">
            <li>
              <Link href="/privacy" className="link-underline">
                Privacy Policy
              </Link>
            </li>
            <li>
              <Link href="/terms" className="link-underline">
                Terms and Conditions
              </Link>
            </li>
          </ul>
          <button
            type="button"
            onClick={() => scrollTo(0)}
            className="group inline-flex items-center gap-3 text-[0.66rem] font-semibold uppercase tracking-[0.24em] text-ink"
          >
            Back to top
            <span aria-hidden className="relative grid h-9 w-9 place-items-center overflow-hidden rounded-full border border-gold">
              <span className="transition-transform duration-500 group-hover:-translate-y-8">↑</span>
              <span className="absolute translate-y-8 transition-transform duration-500 group-hover:translate-y-0">↑</span>
            </span>
          </button>
        </div>
      </div>
    </footer>
  );
}
