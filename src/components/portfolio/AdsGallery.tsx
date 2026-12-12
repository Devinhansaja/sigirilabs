"use client";

import Image from "next/image";
import { useMemo, useState } from "react";
import type { AdAspect, MetaAd } from "@/config/portfolio";
import { Chip, DemoBadge, MediaPlaceholder } from "./Placeholder";

const aspectClass: Record<AdAspect, string> = {
  "1:1": "aspect-square",
  "4:5": "aspect-[4/5]",
  "9:16": "aspect-[9/16]",
  "16:9": "aspect-video",
};

export function AdsGallery({ ads }: { ads: MetaAd[] }) {
  const objectives = useMemo(() => ["All", ...Array.from(new Set(ads.map((a) => a.objective)))], [ads]);
  const [objective, setObjective] = useState("All");
  const shown = objective === "All" ? ads : ads.filter((a) => a.objective === objective);

  return (
    <div className="mx-auto max-w-7xl px-6">
      <div className="flex flex-wrap gap-2" role="group" aria-label="Filter by campaign objective">
        {objectives.map((o) => (
          <Chip key={o} active={o === objective} onClick={() => setObjective(o)}>
            {o}
          </Chip>
        ))}
      </div>
      <p className="mt-4 text-sm text-stone" aria-live="polite">
        {shown.length} {shown.length === 1 ? "creative" : "creatives"}
      </p>

      <ul className="mt-8 columns-1 gap-6 sm:columns-2 lg:columns-3">
        {shown.map((ad) => (
          <li key={ad.slug} className="mb-6 break-inside-avoid border border-line bg-white">
            <div className={`relative ${aspectClass[ad.aspect]} w-full overflow-hidden bg-ivory`}>
              {ad.isDemo && <DemoBadge />}
              {ad.media?.type === "image" && (
                <Image src={ad.media.src} alt={ad.media.alt} fill sizes="(min-width:1024px) 30vw, (min-width:640px) 45vw, 100vw" className="object-cover" />
              )}
              {ad.media?.type === "video" && (
                <video
                  className="absolute inset-0 h-full w-full object-cover"
                  src={ad.media.src}
                  poster={ad.media.poster}
                  controls
                  muted
                  playsInline
                  preload="metadata"
                  aria-label={ad.media.alt}
                />
              )}
              {!ad.media && <MediaPlaceholder label={`${ad.aspect} ad creative`} />}
            </div>
            <div className="p-5">
              <div className="flex flex-wrap gap-1.5">
                {ad.platforms.map((p) => (
                  <span key={p} className="bg-ivory px-2 py-0.5 text-[0.6rem] font-semibold uppercase tracking-[0.16em] text-gold-deep">
                    {p}
                  </span>
                ))}
              </div>
              <h3 className="mt-3 font-display text-2xl leading-tight">{ad.title}</h3>
              <p className="mt-1 text-xs uppercase tracking-[0.16em] text-stone">
                {ad.client} · {ad.objective}
                {ad.year ? ` · ${ad.year}` : ""}
              </p>
              <p className="mt-3 text-sm leading-relaxed text-stone">{ad.summary}</p>
              {ad.results.length > 0 && (
                <dl className="mt-4 grid grid-cols-2 gap-4 border-t border-line pt-4">
                  {ad.results.map((r) => (
                    <div key={r.label}>
                      <dt className="text-[0.6rem] uppercase tracking-[0.18em] text-stone">{r.label}</dt>
                      <dd className="font-display text-2xl text-forest">{r.value}</dd>
                    </div>
                  ))}
                </dl>
              )}
            </div>
          </li>
        ))}
      </ul>
    </div>
  );
}
