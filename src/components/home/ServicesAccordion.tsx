"use client";

import Link from "next/link";
import { useId, useState } from "react";
import { services } from "@/config/portfolio";

/** The four services as an accordion — one open at a time. */
export function ServicesAccordion() {
  const [open, setOpen] = useState(0);
  const uid = useId();

  return (
    <ul className="border-t border-ink/15">
      {services.map((s, i) => {
        const isOpen = open === i;
        const panel = `${uid}-panel-${i}`;
        const head = `${uid}-head-${i}`;
        return (
          <li key={s.id} className="border-b border-ink/15">
            <h3>
              <button
                id={head}
                type="button"
                aria-expanded={isOpen}
                aria-controls={panel}
                onClick={() => setOpen(isOpen ? -1 : i)}
                className="group grid w-full grid-cols-[auto_1fr_auto] items-center gap-5 py-6 text-left lg:gap-10 lg:py-8"
              >
                <span className="font-display text-2xl text-gold lg:text-3xl">{s.number}</span>
                <span>
                  <span className={`block font-display text-[clamp(1.9rem,1.3rem+2.4vw,3.6rem)] leading-none transition-colors ${isOpen ? "text-maroon" : "text-ink group-hover:text-maroon"}`}>
                    {s.title}
                  </span>
                  <span className="mt-2 hidden text-sm text-stone sm:block">{s.tagline}</span>
                </span>
                <span
                  aria-hidden
                  className={`relative grid h-11 w-11 place-items-center rounded-full border transition-colors ${isOpen ? "border-maroon bg-maroon text-white" : "border-gold text-ink"}`}
                >
                  <span className="absolute h-px w-4 bg-current" />
                  <span className={`absolute h-4 w-px bg-current transition-transform duration-300 ${isOpen ? "scale-y-0" : ""}`} />
                </span>
              </button>
            </h3>
            <div
              id={panel}
              role="region"
              aria-labelledby={head}
              className={`grid transition-[grid-template-rows] duration-500 ease-[var(--ease-cinema)] ${isOpen ? "grid-rows-[1fr]" : "grid-rows-[0fr]"}`}
            >
              <div className="overflow-hidden" inert={!isOpen}>
                <div className="grid gap-8 pb-10 lg:grid-cols-[auto_1fr_1fr] lg:gap-10 lg:pl-0">
                  <span aria-hidden className="hidden w-[3.25rem] lg:block" />
                  <p className="lede max-w-xl">{s.body}</p>
                  <div>
                    <ul className="flex flex-wrap gap-2">
                      {s.includes.map((x) => (
                        <li key={x} className="border border-line bg-white px-3 py-1.5 text-xs font-medium text-stone">
                          {x}
                        </li>
                      ))}
                    </ul>
                    <div className="mt-6 flex flex-wrap gap-3">
                      <Link href={s.href} className="btn btn-primary">
                        {s.cta}
                      </Link>
                      <Link href={`/contact?interest=${encodeURIComponent(s.title)}#inquiry`} className="btn btn-ghost">
                        Get a quote
                      </Link>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </li>
        );
      })}
    </ul>
  );
}
