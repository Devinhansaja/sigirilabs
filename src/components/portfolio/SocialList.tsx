import Image from "next/image";
import type { SocialProject } from "@/config/portfolio";
import { DemoBadge, MediaPlaceholder } from "./Placeholder";

/** Pages we manage: a 3×2 post grid beside the client details. */
export function SocialList({ projects }: { projects: SocialProject[] }) {
  return (
    <ol className="mx-auto max-w-7xl space-y-20 px-6">
      {projects.map((p, i) => (
        <li key={p.slug} className="grid items-center gap-10 lg:grid-cols-[1.2fr_1fr] lg:gap-16">
          <div className={`relative ${i % 2 ? "lg:order-2" : ""}`}>
            {p.isDemo && <DemoBadge />}
            <ul className="grid grid-cols-3 gap-1.5 border border-line bg-white p-1.5">
              {Array.from({ length: 6 }, (_, k) => p.posts[k]).map((post, k) => (
                <li key={k} className="relative aspect-square overflow-hidden bg-ivory">
                  {post ? (
                    <Image src={post.src} alt={post.alt} fill sizes="(min-width:1024px) 18vw, 32vw" className="object-cover" />
                  ) : (
                    <MediaPlaceholder label={k === 0 ? "Post" : ""} />
                  )}
                </li>
              ))}
            </ul>
          </div>
          <div>
            <p className="text-[0.62rem] font-semibold uppercase tracking-[0.22em] text-gold-deep">{p.industry}</p>
            <h3 className="mt-2 font-display text-4xl leading-tight">{p.client}</h3>
            <div className="mt-3 flex flex-wrap gap-1.5">
              {p.platforms.map((pl) => (
                <span key={pl} className="bg-ivory px-2 py-0.5 text-[0.6rem] font-semibold uppercase tracking-[0.16em] text-gold-deep">
                  {pl}
                </span>
              ))}
            </div>
            <p className="mt-5 leading-relaxed text-stone">{p.summary}</p>
            {p.results.length > 0 && (
              <dl className="mt-6 grid grid-cols-2 gap-4 border-t border-line pt-5">
                {p.results.map((r) => (
                  <div key={r.label}>
                    <dt className="text-[0.6rem] uppercase tracking-[0.18em] text-stone">{r.label}</dt>
                    <dd className="font-display text-3xl text-forest">{r.value}</dd>
                  </div>
                ))}
              </dl>
            )}
            {p.url && (
              <a href={p.url} target="_blank" rel="noopener noreferrer" className="btn btn-ghost mt-8">
                View page ↗
              </a>
            )}
          </div>
        </li>
      ))}
    </ol>
  );
}
