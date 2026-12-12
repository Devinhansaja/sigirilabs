import Image from "next/image";
import Link from "next/link";
import type { WebsiteProject } from "@/config/portfolio";
import { DemoBadge, MediaPlaceholder } from "./Placeholder";

function hostOf(url: string) {
  if (url.startsWith("/")) return "sigirilabs";
  try {
    return new URL(url).host.replace(/^www\./, "");
  } catch {
    return url;
  }
}

/** Screenshot in a minimal browser frame. */
function BrowserFrame({ site }: { site: WebsiteProject }) {
  return (
    <div className="overflow-hidden border border-line bg-white shadow-[0_30px_60px_-40px_rgba(28,28,28,.45)]">
      <div className="flex items-center gap-2 border-b border-line bg-ivory px-4 py-2.5">
        <span className="h-2.5 w-2.5 rounded-full bg-maroon/60" />
        <span className="h-2.5 w-2.5 rounded-full bg-gold/70" />
        <span className="h-2.5 w-2.5 rounded-full bg-forest/60" />
        <span className="ml-3 truncate rounded-full bg-white px-3 py-0.5 text-[0.65rem] text-stone">{site.url ? hostOf(site.url) : "private project"}</span>
      </div>
      <div className="relative aspect-[16/10] bg-ivory">
        {site.isDemo && <DemoBadge />}
        {site.image ? (
          <Image src={site.image.src} alt={site.image.alt} fill sizes="(min-width:1024px) 55vw, 100vw" className="object-cover object-top" />
        ) : (
          <MediaPlaceholder label="Website screenshot" />
        )}
      </div>
    </div>
  );
}

export function WebsiteList({ sites }: { sites: WebsiteProject[] }) {
  return (
    <ol className="mx-auto max-w-7xl space-y-24 px-6">
      {sites.map((s, i) => (
        <li key={s.slug} className="grid items-center gap-10 lg:grid-cols-[1.35fr_1fr] lg:gap-16">
          <div className={i % 2 ? "lg:order-2" : ""}>
            <BrowserFrame site={s} />
          </div>
          <div>
            <span className="font-display text-5xl text-gold">{String(i + 1).padStart(2, "0")}</span>
            <h3 className="mt-2 font-display text-4xl leading-tight">{s.name}</h3>
            <p className="mt-1 text-xs uppercase tracking-[0.16em] text-stone">
              {s.client}
              {s.year ? ` · ${s.year}` : ""}
            </p>
            <p className="mt-5 leading-relaxed text-stone">{s.summary}</p>
            <dl className="mt-6 grid grid-cols-2 gap-6 border-t border-line pt-5 text-sm">
              <div>
                <dt className="text-[0.6rem] font-semibold uppercase tracking-[0.2em] text-gold-deep">What we did</dt>
                <dd className="mt-1.5 text-ink">{s.services.join(", ")}</dd>
              </div>
              <div>
                <dt className="text-[0.6rem] font-semibold uppercase tracking-[0.2em] text-gold-deep">Built with</dt>
                <dd className="mt-1.5 text-ink">{s.stack.join(", ")}</dd>
              </div>
            </dl>
            {s.url &&
              (s.url.startsWith("/") ? (
                <Link href={s.url} className="btn btn-ghost mt-8">
                  View site
                </Link>
              ) : (
                <a href={s.url} target="_blank" rel="noopener noreferrer" className="btn btn-ghost mt-8">
                  Visit site ↗
                </a>
              ))}
          </div>
        </li>
      ))}
    </ol>
  );
}
