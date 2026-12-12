"use client";

import { useMemo, useState } from "react";
import type { Recording } from "@/config/portfolio";
import { Chip, DemoBadge, MediaPlaceholder } from "./Placeholder";

/** Loads the YouTube player only after a click (privacy-enhanced domain, no third-party requests before that). */
function YouTubeLite({ id, title }: { id: string; title: string }) {
  const [on, setOn] = useState(false);
  if (on)
    return (
      <iframe
        className="absolute inset-0 h-full w-full"
        src={`https://www.youtube-nocookie.com/embed/${encodeURIComponent(id)}?autoplay=1&rel=0`}
        title={title}
        allow="autoplay; encrypted-media; picture-in-picture; fullscreen"
        allowFullScreen
      />
    );
  return (
    <button type="button" onClick={() => setOn(true)} className="group absolute inset-0" aria-label={`Play recording: ${title}`}>
      {/* eslint-disable-next-line @next/next/no-img-element -- remote YouTube thumbnail, not worth configuring a remote image loader */}
      <img src={`https://i.ytimg.com/vi/${encodeURIComponent(id)}/hqdefault.jpg`} alt="" loading="lazy" className="h-full w-full object-cover" />
      <PlayIcon />
    </button>
  );
}

function PlayIcon() {
  return (
    <span aria-hidden className="absolute inset-0 grid place-items-center">
      <span className="grid h-16 w-16 place-items-center rounded-full bg-white/90 text-ink shadow-lg transition-transform group-hover:scale-110">
        <svg width="18" height="20" viewBox="0 0 18 20">
          <path d="M0 0l18 10L0 20z" fill="currentColor" />
        </svg>
      </span>
    </span>
  );
}

function Player({ r }: { r: Recording }) {
  const s = r.source;
  if (!s) return <MediaPlaceholder label="Recording coming soon" />;
  if (s.type === "youtube") return <YouTubeLite id={s.id} title={r.title} />;
  if (s.type === "file")
    return <video className="absolute inset-0 h-full w-full bg-ink object-contain" src={s.src} poster={s.poster} controls playsInline preload="metadata" />;
  return <MediaPlaceholder label="Available to enrolled students" />;
}

export function RecordingsGallery({ recordings }: { recordings: Recording[] }) {
  const topics = useMemo(() => ["All", ...Array.from(new Set(recordings.map((r) => r.topic)))], [recordings]);
  const [topic, setTopic] = useState("All");
  const [q, setQ] = useState("");
  const needle = q.trim().toLowerCase();
  const shown = recordings.filter(
    (r) =>
      (topic === "All" || r.topic === topic) &&
      (!needle || `${r.title} ${r.topic} ${r.lecturer} ${r.summary}`.toLowerCase().includes(needle)),
  );

  return (
    <div className="mx-auto max-w-7xl px-6">
      <div className="flex flex-col gap-5 lg:flex-row lg:items-center lg:justify-between">
        <div className="flex flex-wrap gap-2" role="group" aria-label="Filter by topic">
          {topics.map((t) => (
            <Chip key={t} active={t === topic} onClick={() => setTopic(t)}>
              {t}
            </Chip>
          ))}
        </div>
        <label className="block lg:w-80">
          <span className="sr-only">Search recordings</span>
          <input type="search" value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search recordings" className="field" />
        </label>
      </div>
      <p className="mt-4 text-sm text-stone" aria-live="polite">
        {shown.length} {shown.length === 1 ? "recording" : "recordings"}
      </p>

      {shown.length === 0 ? (
        <p className="mt-10 font-display text-2xl text-stone">No recordings match that search.</p>
      ) : (
        <ul className="mt-8 grid gap-8 md:grid-cols-2">
          {shown.map((r) => (
            <li key={r.slug} className="border border-line bg-white">
              <div className="relative aspect-video overflow-hidden bg-ivory">
                {r.isDemo && <DemoBadge />}
                <Player r={r} />
              </div>
              <div className="p-6">
                <p className="text-[0.62rem] font-semibold uppercase tracking-[0.22em] text-gold-deep">{r.topic}</p>
                <h3 className="mt-2 font-display text-3xl leading-tight">{r.title}</h3>
                <p className="mt-1 text-xs uppercase tracking-[0.16em] text-stone">
                  {[r.lecturer, r.duration, r.date && new Date(r.date).toLocaleDateString("en-GB", { dateStyle: "medium" })].filter(Boolean).join(" · ")}
                </p>
                <p className="mt-3 text-sm leading-relaxed text-stone">{r.summary}</p>
              </div>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
