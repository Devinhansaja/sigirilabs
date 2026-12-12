"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { navigation } from "@/config/brand";
import { useEngine } from "@/components/engine/AnimationEngine";
import { Wordmark } from "./Wordmark";
import { BrahmiMark } from "@/components/effects/Brahmi";

/**
 * Floating "inscription tablet" navigation: a framed bar inset from the edges,
 * links numbered in Roman numerals with a red underline cut on hover/active.
 * On the homepage it stays reduced to the wordmark
 * during the Lion Gate opening, then the frame settles in.
 */
export function Navigation() {
  const pathname = usePathname();
  const isHome = pathname === "/";
  const { reduced, scrollTo } = useEngine();
  const [scrolledPastGate, setScrolledPastGate] = useState(false);
  const compact = !isHome || reduced || scrolledPastGate;
  const [open, setOpen] = useState(false);
  // Close the mobile menu whenever the route changes (derived during render, no effect needed).
  const [menuPath, setMenuPath] = useState(pathname);
  if (menuPath !== pathname) {
    setMenuPath(pathname);
    setOpen(false);
  }
  const menuBtn = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    if (!isHome) return;
    const onScroll = () => {
      const anchor = document.getElementById("discover");
      const threshold = anchor ? anchor.getBoundingClientRect().top + window.scrollY - window.innerHeight * 0.6 : window.innerHeight;
      setScrolledPastGate(window.scrollY > Math.max(threshold, 40));
    };
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll);
    return () => {
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
    };
  }, [isHome]);

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setOpen(false);
        menuBtn.current?.focus();
      }
    };
    document.addEventListener("keydown", onKey);
    document.documentElement.style.overflow = "hidden";
    return () => {
      document.removeEventListener("keydown", onKey);
      document.documentElement.style.overflow = "";
    };
  }, [open]);

  // Same-page hash links (e.g. "/#advantage") scroll smoothly instead of jumping.
  const onNav = (href: string) => (e: React.MouseEvent) => {
    if (isHome && href.startsWith("/#")) {
      e.preventDefault();
      setOpen(false);
      scrollTo(href.slice(1));
    }
  };

  const isActive = (href: string) => (href === "/" ? pathname === "/" : !href.includes("#") && pathname.startsWith(href));

  if (pathname.startsWith("/admin")) return null;

  const roman = ["I", "II", "III", "IV", "V", "VI", "VII", "VIII"];

  return (
    <>
      <a href="#main" className="sr-only-focusable fixed left-4 top-4 z-[100] bg-ink px-4 py-2 text-sm text-paper">
        Skip to content
      </a>
      <header className="pointer-events-none fixed inset-x-0 top-0 z-50 px-3 pt-3 lg:px-6">
        <div
          className={`pointer-events-auto relative mx-auto flex h-[calc(var(--nav-h)-0.75rem)] max-w-[96rem] items-center justify-between border px-4 transition-[background-color,border-color,box-shadow] duration-700 lg:px-6 ${
            compact
              ? "border-line bg-paper/95 shadow-[0_18px_40px_-30px_rgba(0,0,0,.45)] lg:bg-paper/80 lg:backdrop-blur-md"
              : "border-transparent bg-transparent"
          }`}
        >
          {/* inscription corner ticks */}
          <span aria-hidden className={`nav-ticks transition-opacity duration-700 ${compact ? "opacity-100" : "opacity-0"}`} />

          <div className={`transition-all duration-700 ${compact ? "" : "lg:absolute lg:left-1/2 lg:-translate-x-1/2"}`}>
            <Wordmark className={`transition-all duration-700 ${compact ? "h-6" : "h-7"}`} priority />
          </div>

          <nav aria-label="Primary" className={`hidden transition-opacity duration-700 lg:block ${compact ? "opacity-100" : "pointer-events-none opacity-0"}`}>
            <ul className="flex items-center">
              {navigation.map((n, i) => {
                const active = isActive(n.href);
                return (
                  <li key={n.href} className="flex items-center">
                    {i > 0 && <span aria-hidden className="mx-3 h-1 w-1 rotate-45 bg-sand xl:mx-4" />}
                    <Link
                      href={n.href}
                      onClick={onNav(n.href)}
                      aria-current={active ? "page" : undefined}
                      tabIndex={compact ? undefined : -1}
                      className={`nav-link group relative flex flex-col items-center py-2 ${active ? "text-ink" : "text-stone hover:text-ink"}`}
                    >
                      <span aria-hidden className={`font-display text-[0.78rem] leading-none tracking-[0.2em] transition-colors ${active ? "text-red" : "text-stone/60 group-hover:text-red"}`}>
                        {roman[i]}
                      </span>
                      <span className="mt-1 text-[0.68rem] font-semibold uppercase tracking-[0.2em]">{n.label}</span>
                      <span
                        aria-hidden
                        className={`absolute -bottom-0.5 left-1/2 h-px -translate-x-1/2 bg-red transition-all duration-500 ease-[var(--ease-cinema)] ${
                          active ? "w-full" : "w-0 group-hover:w-full"
                        }`}
                      />
                    </Link>
                  </li>
                );
              })}
            </ul>
          </nav>

          <div className="ml-auto flex items-center gap-2 lg:ml-0">
            <Link
              href="/contact#inquiry"
              className={`btn btn-primary hidden h-10 px-5 text-[0.68rem] transition-opacity duration-700 sm:inline-flex ${
                compact ? "opacity-100" : "pointer-events-none opacity-0"
              }`}
              tabIndex={compact ? undefined : -1}
            >
              Get a Quote
            </Link>
            <button
              ref={menuBtn}
              type="button"
              className="grid h-10 w-10 place-items-center border border-line lg:hidden"
              aria-label={open ? "Close menu" : "Open menu"}
              aria-expanded={open}
              aria-controls="mobile-menu"
              onClick={() => setOpen((o) => !o)}
            >
              <span aria-hidden className="relative block h-3 w-5">
                <span className={`absolute left-0 top-0 h-px w-5 bg-ink transition-transform duration-500 ${open ? "translate-y-1.5 rotate-45" : ""}`} />
                <span className={`absolute bottom-0 left-0 h-px bg-ink transition-all duration-500 ${open ? "w-5 -translate-y-1.5 -rotate-45" : "w-3"}`} />
              </span>
            </button>
          </div>
        </div>
      </header>

      <AnimatePresence>
        {open && (
          <motion.div
            id="mobile-menu"
            role="dialog"
            aria-modal="true"
            aria-label="Site menu"
            initial={{ clipPath: "inset(0 0 100% 0)" }}
            animate={{ clipPath: "inset(0 0 0% 0)" }}
            exit={{ clipPath: "inset(0 0 100% 0)" }}
            transition={{ duration: 0.6, ease: [0.22, 1, 0.36, 1] }}
            className="fixed inset-0 z-40 flex flex-col overflow-hidden bg-paper px-6 pb-8 pt-[calc(var(--nav-h)+2.5rem)] lg:hidden"
          >
            <BrahmiMark className="pointer-events-none absolute -right-6 bottom-28 text-[28vw] leading-none opacity-30 [writing-mode:vertical-rl]" />
            <p className="eyebrow">Menu</p>
            <nav aria-label="Mobile" className="mt-6">
              <ul>
                {navigation.map((n, i) => (
                  <motion.li
                    key={n.href}
                    initial={{ opacity: 0, x: -18 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ delay: 0.15 + i * 0.05, ease: [0.22, 1, 0.36, 1] }}
                    className="border-b border-line"
                  >
                    <Link
                      href={n.href}
                      onClick={onNav(n.href)}
                      aria-current={isActive(n.href) ? "page" : undefined}
                      className="flex items-baseline gap-5 py-3 font-display text-[2rem] leading-tight"
                    >
                      <span className={`w-8 text-xs tracking-[0.2em] ${isActive(n.href) ? "text-red" : "text-stone"}`}>{roman[i]}</span>
                      {n.label}
                    </Link>
                  </motion.li>
                ))}
              </ul>
            </nav>
            <div className="mt-auto flex items-center gap-3">
              <Link href="/contact#inquiry" className="btn btn-primary h-12 flex-1 justify-center">
                Get a Quote
              </Link>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}
