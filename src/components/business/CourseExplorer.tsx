"use client";

import Image from "next/image";
import Link from "next/link";
import { useEffect, useMemo, useState, useDeferredValue } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { courseCategories, courses, TBC, type CourseCategory, type CourseLevel } from "@/config/courses";
import { getLecturer } from "@/config/lecturers";
import { DemoNotice } from "./DemoNotice";

const levels: (CourseLevel | "All")[] = ["All", "Beginner", "Intermediate", "Advanced", "All levels"];

/**
 * Interactive course explorer: free-text search + category + level filters.
 * Data comes from src/config/courses.ts. Intentionally calm motion.
 */
export function CourseExplorer({ headingLevel = "h3", limit }: { headingLevel?: "h2" | "h3"; limit?: number }) {
  const [query, setQuery] = useState("");
  const [category, setCategory] = useState<CourseCategory | "All">("All");
  const [level, setLevel] = useState<CourseLevel | "All">("All");
  const deferred = useDeferredValue(query);

  // Deep links such as /courses?category=Web%20Technologies&q=design
  useEffect(() => {
    const p = new URLSearchParams(window.location.search);
    const c = p.get("category");
    // eslint-disable-next-line react-hooks/set-state-in-effect -- one-time sync from the URL (external state) after hydration
    if (c && (courseCategories as readonly string[]).includes(c)) setCategory(c as CourseCategory);
    const q = p.get("q");
    if (q) setQuery(q);
  }, []);
  const H = headingLevel;

  const results = useMemo(() => {
    const q = deferred.trim().toLowerCase();
    return courses.filter((c) => {
      if (category !== "All" && c.category !== category) return false;
      if (level !== "All" && c.level !== level) return false;
      if (!q) return true;
      const lecturer = c.lecturer ? getLecturer(c.lecturer)?.name ?? "" : "";
      return [c.name, c.summary, c.category, lecturer, ...c.outcomes].join(" ").toLowerCase().includes(q);
    });
  }, [deferred, category, level]);

  const shown = limit ? results.slice(0, limit) : results;

  return (
    <div className="mx-auto max-w-7xl px-6">
      <DemoNotice>
        Sample course listings that show how the explorer works. Courses, durations, schedules and fees are not yet confirmed — edit{" "}
        <code className="text-ink">src/config/courses.ts</code>.
      </DemoNotice>

      <div className="mt-10 grid gap-6 lg:grid-cols-[1fr_auto] lg:items-end">
        <div>
          <label htmlFor="course-search" className="eyebrow">
            Search courses
          </label>
          <input
            id="course-search"
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Try “web”, “AI” or “design”"
            className="field mt-2 text-lg"
            autoComplete="off"
          />
        </div>
        <div>
          <label htmlFor="course-level" className="eyebrow">
            Level
          </label>
          <select
            id="course-level"
            value={level}
            onChange={(e) => setLevel(e.target.value as CourseLevel | "All")}
            className="field mt-2 min-w-48 cursor-pointer"
          >
            {levels.map((l) => (
              <option key={l} value={l}>
                {l === "All" ? "All levels" : l}
              </option>
            ))}
          </select>
        </div>
      </div>

      <div className="mt-8 flex flex-wrap gap-2" role="group" aria-label="Filter by category">
        {(["All", ...courseCategories] as const).map((c) => (
          <button
            key={c}
            type="button"
            aria-pressed={category === c}
            onClick={() => setCategory(c)}
            className={`border px-4 py-2 text-xs font-semibold uppercase tracking-[0.14em] transition-colors ${
              category === c ? "border-ink bg-ink text-paper" : "border-line text-ink hover:border-gold"
            }`}
          >
            {c === "All" ? "All courses" : c}
          </button>
        ))}
      </div>

      <p className="mt-6 text-sm text-stone" aria-live="polite">
        {results.length} {results.length === 1 ? "course" : "courses"} found
      </p>

      <ul className="mt-6 divide-y divide-line border-y border-line">
        <AnimatePresence initial={false}>
          {shown.map((c) => {
            const lecturer = c.lecturer ? getLecturer(c.lecturer) : null;
            return (
              <motion.li
                key={c.slug}
                layout
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                transition={{ duration: 0.3 }}
                className="grid gap-6 py-8 md:grid-cols-[14rem_1fr] lg:grid-cols-[16rem_1fr_15rem]"
              >
                <div className="relative aspect-[4/3] overflow-hidden bg-ivory">
                  <Image src={c.image} alt={c.imageAlt} fill sizes="(min-width:1024px) 16rem, (min-width:768px) 14rem, 100vw" className="object-contain" />
                </div>
                <div>
                  <p className="eyebrow">{c.category}</p>
                  <H className="mt-2 font-display text-3xl leading-tight">
                    <Link href={`/courses/${c.slug}`} className="link-underline">
                      {c.name}
                    </Link>
                  </H>
                  <p className="mt-3 max-w-xl text-sm leading-relaxed text-stone">{c.summary}</p>
                  <dl className="mt-5 grid grid-cols-2 gap-x-6 gap-y-2 text-sm sm:grid-cols-3">
                    {[
                      ["Duration", c.duration ?? TBC],
                      ["Level", c.level],
                      ["Delivery", c.delivery ?? TBC],
                      ["Lecturer", lecturer?.name ?? TBC],
                      ["Fee", c.fee ?? TBC],
                    ].map(([k, v]) => (
                      <div key={k}>
                        <dt className="text-[0.6rem] font-semibold uppercase tracking-[0.22em] text-gold-deep">{k}</dt>
                        <dd className={v === TBC ? "text-stone" : ""}>{v}</dd>
                      </div>
                    ))}
                  </dl>
                </div>
                <div className="flex flex-row gap-3 md:col-span-2 lg:col-span-1 lg:flex-col lg:items-stretch lg:justify-center">
                  <Link href={`/courses/${c.slug}`} className="btn btn-primary justify-center">
                    View Course
                  </Link>
                  <Link href={`/contact?interest=${encodeURIComponent(c.category)}&course=${c.slug}#inquiry`} className="btn btn-ghost justify-center">
                    Enquire to Enroll
                  </Link>
                </div>
              </motion.li>
            );
          })}
        </AnimatePresence>
      </ul>
      {!results.length && (
        <div className="py-16 text-center">
          <p className="font-display text-3xl">No courses match your search.</p>
          <button
            type="button"
            className="mt-4 text-sm font-semibold uppercase tracking-[0.16em] text-maroon"
            onClick={() => {
              setQuery("");
              setCategory("All");
              setLevel("All");
            }}
          >
            Clear filters
          </button>
        </div>
      )}
      {limit && results.length > limit && (
        <div className="mt-10 text-center">
          <Link href="/courses" className="btn btn-ghost">
            View all {results.length} courses
          </Link>
        </div>
      )}
    </div>
  );
}
