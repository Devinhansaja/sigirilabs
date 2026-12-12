"use client";

import Image from "next/image";
import Link from "next/link";
import { useState } from "react";
import { metaAds, services, socialProjects, videoWorks, websites, type ServiceId } from "@/config/portfolio";
import { Chip, DemoBadge, MediaPlaceholder } from "@/components/portfolio/Placeholder";

type Item = { key: string; service: ServiceId; title: string; client: string; thumb: string | null; href: string; isDemo: boolean };

const items: Item[] = [
  ...socialProjects.map((p) => ({
    key: `s-${p.slug}`,
    service: "social" as const,
    title: `${p.industry} page`,
    client: p.client,
    thumb: p.posts[0]?.src ?? null,
    href: "/work/social-media",
    isDemo: p.isDemo,
  })),
  ...videoWorks.map((v) => ({
    key: `v-${v.slug}`,
    service: "video" as const,
    title: v.title,
    client: v.client,
    thumb: v.source?.type === "youtube" ? `https://i.ytimg.com/vi/${v.source.id}/hqdefault.jpg` : v.source?.type === "file" ? (v.source.poster ?? null) : null,
    href: "/work/video-editing",
    isDemo: v.isDemo,
  })),
  ...metaAds.map((a) => ({
    key: `a-${a.slug}`,
    service: "ads" as const,
    title: a.title,
    client: a.client,
    thumb: a.media?.type === "image" ? a.media.src : a.media?.type === "video" ? (a.media.poster ?? null) : null,
    href: "/work/meta-ads",
    isDemo: a.isDemo,
  })),
  ...websites.map((w) => ({
    key: `w-${w.slug}`,
    service: "web" as const,
    title: w.name,
    client: w.client,
    thumb: w.image?.src ?? null,
    href: "/work/websites",
    isDemo: w.isDemo,
  })),
]
  // Real work first.
  .sort((a, b) => Number(a.isDemo) - Number(b.isDemo));

const label = Object.fromEntries(services.map((s) => [s.id, s.title])) as Record<ServiceId, string>;

/** Homepage portfolio grid, filterable by service. */
export function WorkShowcase({ limit = 8 }: { limit?: number }) {
  const [filter, setFilter] = useState<ServiceId | "all">("all");
  const shown = (filter === "all" ? items : items.filter((i) => i.service === filter)).slice(0, limit);

  return (
    <div>
      <div className="flex flex-wrap gap-2" role="group" aria-label="Filter work by service">
        <Chip active={filter === "all"} onClick={() => setFilter("all")}>
          All
        </Chip>
        {services.map((s) => (
          <Chip key={s.id} active={filter === s.id} onClick={() => setFilter(s.id)}>
            {s.title}
          </Chip>
        ))}
      </div>

      <ul className="mt-10 grid grid-cols-2 gap-3 md:gap-5 lg:grid-cols-4" aria-live="polite">
        {shown.map((it) => (
          <li key={it.key}>
            <Link href={it.href} className="group block">
              <div className="relative aspect-[4/5] overflow-hidden bg-ivory">
                {it.isDemo && <DemoBadge />}
                {it.thumb ? (
                  <Image
                    src={it.thumb}
                    alt=""
                    fill
                    sizes="(min-width:1024px) 22vw, 45vw"
                    unoptimized={it.thumb.startsWith("http")}
                    className="object-cover transition-transform duration-700 group-hover:scale-105"
                  />
                ) : (
                  <MediaPlaceholder label={label[it.service]} />
                )}
              </div>
              <p className="mt-3 text-[0.58rem] font-semibold uppercase tracking-[0.2em] text-gold-deep">{label[it.service]}</p>
              <h3 className="mt-1 font-display text-xl leading-tight group-hover:text-maroon md:text-2xl">{it.title}</h3>
              <p className="text-xs text-stone">{it.client}</p>
            </Link>
          </li>
        ))}
      </ul>
    </div>
  );
}
