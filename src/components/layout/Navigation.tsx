"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { navigation } from "@/config/brand";
import { useEngine } from "@/components/engine/AnimationEngine";
import { Wordmark } from "./Wordmark";

/**
 * Minimal floating navigation. On the homepage it stays reduced to the wordmark
 * during the Lion Gate opening, then settles into a compact sticky bar.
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

  return (
    <>
      <a href="#main" className="sr-only-focusable fixed left-4 top-4 z-[100] bg-ink px-4 py-2 text-sm text-paper">
        Skip to content
      </a>
      <header
        className={`fixed inset-x-0 top-0 z-50 transition-[background-color,border-color,backdrop-filter] duration-700 ${
          compact ? "border-b border-line/70 bg-paper/95 lg:bg-paper/80 lg:backdrop-blur-md" : "border-b border-transparent bg-transparent"
        }`}
      >
        <div className="mx-auto flex h-[var(--nav-h)] max-w-[96rem] items-center justify-between px-5 lg:px-10">
          <div className={`transition-all duration-700 ${compact ? "" : "lg:absolute lg:left-1/2 lg:-translate-x-1/2"}`}>
            <Wordmark className={`transition-all duration-700 ${compact ? "h-6" : "h-7"}`} priority />
          </div>

          <nav aria-label="Primary" className={`hidden transition-opacity duration-700 lg:block ${compact ? "opacity-100" : "pointer-events-none opacity-0"}`}>
            <ul className="flex items-center gap-7">
              {navigation.map((n) => (
                <li key={n.href}>
                  <Link
                    href={n.href}
                    onClick={onNav(n.href)}
                    aria-current={isActive(n.href) ? "page" : undefined}
                    tabIndex={compact ? undefined : -1}
                    className={`link-underline text-[0.72rem] font-semibold uppercase tracking-[0.16em] ${
                      isActive(n.href) ? "text-maroon" : "text-ink"
                    }`}
                  >
                    {n.label}
                  </Link>
                </li>
              ))}
            </ul>
          </nav>

          <div className="ml-auto flex items-center gap-3 lg:ml-0">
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
              className="grid h-10 w-10 place-items-center lg:hidden"
              aria-label={open ? "Close menu" : "Open menu"}
              aria-expanded={open}
              aria-controls="mobile-menu"
              onClick={() => setOpen((o) => !o)}
            >
              <span aria-hidden className="relative block h-3 w-6">
                <span className={`absolute left-0 top-0 h-px w-6 bg-ink transition-transform duration-500 ${open ? "translate-y-1.5 rotate-45" : ""}`} />
                <span className={`absolute bottom-0 left-0 h-px w-6 bg-ink transition-transform duration-500 ${open ? "-translate-y-1.5 -rotate-45" : ""}`} />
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
            className="fixed inset-0 z-40 flex flex-col bg-ivory px-6 pb-10 pt-[calc(var(--nav-h)+2rem)] lg:hidden"
          >
            <nav aria-label="Mobile">
              <ul className="space-y-1">
                {navigation.map((n, i) => (
                  <motion.li key={n.href} initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.15 + i * 0.04 }}>
                    <Link
                      href={n.href}
                      onClick={onNav(n.href)}
                      aria-current={isActive(n.href) ? "page" : undefined}
                      className="flex items-baseline gap-4 py-2 font-display text-4xl"
                    >
                      <span className="text-[0.6rem] font-semibold tracking-[0.2em] text-gold-deep">{String(i + 1).padStart(2, "0")}</span>
                      {n.label}
                    </Link>
                  </motion.li>
                ))}
              </ul>
            </nav>
            <Link href="/contact#inquiry" className="btn btn-primary mt-auto justify-center">
              Get a Quote
            </Link>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}
