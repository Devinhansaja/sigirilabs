"use client";

import { useMemo, useState } from "react";
import type { Aspect, VideoWork } from "@/config/portfolio";
import { Chip, DemoBadge, MediaPlaceholder } from "./Placeholder";
import { VideoPlayer } from "./VideoPlayer";

export const aspectClass: Record<Aspect, string> = {
  "1:1": "aspect-square",
  "4:5": "aspect-[4/5]",
  "9:16": "aspect-[9/16]",
  "16:9": "aspect-video",
};

export function VideoGallery({ videos }: { videos: VideoWork[] }) {
  const kinds = useMemo(() => ["All", ...Array.from(new Set(videos.map((v) => v.kind)))], [videos]);
  const [kind, setKind] = useState("All");
  const shown = kind === "All" ? videos : videos.filter((v) => v.kind === kind);

  return (
    <div className="mx-auto max-w-7xl px-6">
      <div className="flex flex-wrap gap-2" role="group" aria-label="Filter by video type">
        {kinds.map((k) => (
          <Chip key={k} active={k === kind} onClick={() => setKind(k)}>
            {k}
          </Chip>
        ))}
      </div>
      <p className="mt-4 text-sm text-stone" aria-live="polite">
        {shown.length} {shown.length === 1 ? "video" : "videos"}
      </p>

      <ul className="mt-8 columns-1 gap-6 sm:columns-2 lg:columns-3">
        {shown.map((v) => (
          <li key={v.slug} className="mb-6 break-inside-avoid border border-line bg-white">
            <div className={`relative ${aspectClass[v.aspect]} w-full overflow-hidden bg-ivory`}>
              {v.isDemo && <DemoBadge />}
              {v.source ? <VideoPlayer source={v.source} title={v.title} cover /> : <MediaPlaceholder label={`${v.aspect} ${v.kind}`} />}
            </div>
            <div className="p-5">
              <p className="text-[0.62rem] font-semibold uppercase tracking-[0.22em] text-gold-deep">{v.kind}</p>
              <h3 className="mt-2 font-display text-2xl leading-tight">{v.title}</h3>
              <p className="mt-1 text-xs uppercase tracking-[0.16em] text-stone">{v.client}</p>
              <p className="mt-3 text-sm leading-relaxed text-stone">{v.summary}</p>
            </div>
          </li>
        ))}
      </ul>
    </div>
  );
}
