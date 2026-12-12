"use client";

import { useEffect, useState } from "react";
import { sceneChapters } from "@/config/scenes";
import { useEngine } from "@/components/engine/AnimationEngine";

/**
 * Vertical chapter indicator (right edge, desktop). The active chapter is the
 * last anchor whose position has passed 40% of the viewport. Clicking a
 * chapter scrolls smoothly to it.
 */
export function SceneProgress() {
  const { scrollTo } = useEngine();
  const [active, setActive] = useState(0);
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    let raf = 0;
    const measure = () => {
      raf = 0;
      const y = window.scrollY + window.innerHeight * 0.4;
      let idx = 0;
      sceneChapters.forEach((c, i) => {
        const el = document.getElementById(c.id);
        if (el && el.getBoundingClientRect().top + window.scrollY <= y) idx = i;
      });
      setActive(idx);
      const footer = document.querySelector("footer");
      const footerTop = footer ? footer.getBoundingClientRect().top : Infinity;
      setVisible(window.scrollY > 40 && footerTop > window.innerHeight * 0.5);
    };
    const onScroll = () => {
      if (!raf) raf = requestAnimationFrame(measure);
    };
    measure();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll);
    return () => {
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
      if (raf) cancelAnimationFrame(raf);
    };
  }, []);

  return (
    <nav
      aria-label="Homepage chapters"
      className={`fixed right-6 top-1/2 z-40 hidden -translate-y-1/2 transition-opacity duration-700 lg:block ${
        visible ? "opacity-100" : "pointer-events-none opacity-0"
      }`}
    >
      <ol className="flex flex-col items-end gap-3">
        {sceneChapters.map((c, i) => {
          const on = i === active;
          return (
            <li key={c.id}>
              <button
                type="button"
                onClick={() => scrollTo(`#${c.id}`)}
                aria-current={on ? "step" : undefined}
                tabIndex={visible ? undefined : -1}
                className="group flex items-center gap-3 py-0.5 text-right"
              >
                <span className="flex items-center text-[0.62rem] font-semibold uppercase tracking-[0.22em]">
                  <span
                    aria-hidden
                    className="max-w-0 overflow-hidden whitespace-nowrap text-stone opacity-0 transition-all duration-500 group-hover:max-w-[12rem] group-hover:opacity-100 group-focus-visible:max-w-[12rem] group-focus-visible:opacity-100"
                  >
                    {c.label}&nbsp;—&nbsp;
                  </span>
                  <span className={`transition-colors duration-500 ${on ? "text-ink" : "text-transparent group-hover:text-stone group-focus-visible:text-stone"}`}>
                    {c.number}
                  </span>
                  <span className="sr-only"> {c.label}</span>
                </span>
                <span aria-hidden className={`block h-px transition-all duration-500 ${on ? "w-10 bg-gold" : "w-4 bg-stone/50 group-hover:w-6"}`} />
              </button>
            </li>
          );
        })}
      </ol>
    </nav>
  );
}
