"use client";

import { useEffect, useRef, useState } from "react";
import { usePathname } from "next/navigation";
import Image from "next/image";
import { brand } from "@/config/brand";

const DURATION = 1100;

/**
 * Route change transition: a white screen with the large wordmark glitching
 * (black slices with a flash of red), which then wipes away to reveal the new
 * page. Not shown on the first load (the preloader covers that), in the admin,
 * or for prefers-reduced-motion.
 */
export function PageTransition() {
  const pathname = usePathname();
  const first = useRef(true);
  const [run, setRun] = useState(0);

  useEffect(() => {
    if (first.current) {
      first.current = false;
      return;
    }
    if (pathname.startsWith("/admin")) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    // eslint-disable-next-line react-hooks/set-state-in-effect -- replays the overlay once per navigation
    setRun((n) => n + 1);
    const t = window.setTimeout(() => setRun(0), DURATION);
    return () => window.clearTimeout(t);
  }, [pathname]);

  if (!run) return null;

  return (
    <div key={run} aria-hidden className="route-transition fixed inset-0 z-[95] grid place-items-center bg-paper">
      <span className="route-logo relative inline-block w-[min(78vw,46rem)]">
        <Image src="/brand/wordmark.png" alt={brand.name} width={960} height={233} priority className="route-base h-auto w-full" />
        <span className="glitch-layer route-red" />
        <span className="glitch-layer route-ink" />
      </span>
    </div>
  );
}
