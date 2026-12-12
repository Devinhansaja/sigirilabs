"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

const tabs = [
  { label: "All Work", href: "/work" },
  { label: "Social Media", href: "/work/social-media" },
  { label: "Video Editing", href: "/work/video-editing" },
  { label: "Meta Ads", href: "/work/meta-ads" },
  { label: "Websites", href: "/work/websites" },
];

/** Sub-navigation shared by every /work page. */
export function WorkTabs() {
  const path = usePathname();
  return (
    <nav aria-label="Our work" className="sticky top-[var(--nav-h)] z-30 border-b border-line bg-paper/95 lg:backdrop-blur">
      <ul className="mx-auto flex max-w-7xl gap-1 overflow-x-auto px-6 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
        {tabs.map((t) => {
          const active = path === t.href;
          return (
            <li key={t.href} className="shrink-0">
              <Link
                href={t.href}
                aria-current={active ? "page" : undefined}
                className={`relative block px-4 py-4 text-[0.66rem] font-semibold uppercase tracking-[0.22em] transition-colors ${
                  active ? "text-ink" : "text-stone hover:text-ink"
                }`}
              >
                {t.label}
                <span aria-hidden className={`absolute inset-x-4 bottom-0 h-0.5 bg-gold transition-transform ${active ? "scale-x-100" : "scale-x-0"}`} />
              </Link>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}
