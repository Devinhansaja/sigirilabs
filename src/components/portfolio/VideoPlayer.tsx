"use client";

import { useState } from "react";
import type { VideoSource } from "@/config/portfolio";

/**
 * YouTube (privacy-enhanced, loaded only after a click) or a local .mp4.
 * Fills its positioned parent.
 */
export function VideoPlayer({ source, title, cover = false }: { source: VideoSource; title: string; cover?: boolean }) {
  const [on, setOn] = useState(false);

  if (source.type === "file")
    return (
      <video
        className={`absolute inset-0 h-full w-full bg-ink ${cover ? "object-cover" : "object-contain"}`}
        src={source.src}
        poster={source.poster}
        controls
        playsInline
        preload="metadata"
        aria-label={title}
      />
    );

  if (on)
    return (
      <iframe
        className="absolute inset-0 h-full w-full"
        src={`https://www.youtube-nocookie.com/embed/${encodeURIComponent(source.id)}?autoplay=1&rel=0`}
        title={title}
        allow="autoplay; encrypted-media; picture-in-picture; fullscreen"
        allowFullScreen
      />
    );

  return (
    <button type="button" onClick={() => setOn(true)} className="group absolute inset-0 bg-ink" aria-label={`Play video: ${title}`}>
      {/* eslint-disable-next-line @next/next/no-img-element -- remote YouTube thumbnail */}
      <img src={`https://i.ytimg.com/vi/${encodeURIComponent(source.id)}/hqdefault.jpg`} alt="" loading="lazy" className="h-full w-full object-cover opacity-90" />
      <span aria-hidden className="absolute inset-0 grid place-items-center">
        <span className="grid h-16 w-16 place-items-center rounded-full bg-white/90 text-ink shadow-lg transition-transform group-hover:scale-110">
          <svg width="18" height="20" viewBox="0 0 18 20">
            <path d="M0 0l18 10L0 20z" fill="currentColor" />
          </svg>
        </span>
      </span>
    </button>
  );
}
