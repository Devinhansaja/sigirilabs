"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import type { MetaAd, Service, SocialProject, Testimonial, VideoWork, WebsiteProject } from "@/config/portfolio";
import { Area, Check, Multi, NumberField, Results, Select, Tags, Text, slugify } from "./fields";
import { AdMediaField, ImageField, ImageList, PreviewContext, VideoSourceField, type VideoSource } from "./Upload";
import { Inquiries } from "./Inquiries";

type Portfolio = {
  showreel: VideoSource | null;
  socialProjects: SocialProject[];
  videoWorks: VideoWork[];
  metaAds: MetaAd[];
  websites: WebsiteProject[];
  testimonials: Testimonial[];
};
type Services = { services: Service[] };

type Loaded<T> = { data: T; sha: string | null };

const ASPECTS = ["1:1", "4:5", "9:16", "16:9"] as const;
const SOCIAL_PLATFORMS = ["Facebook", "Instagram", "TikTok", "LinkedIn", "YouTube"] as const;
const AD_PLATFORMS = ["Facebook", "Instagram", "Messenger", "Reels", "Stories"] as const;
const OBJECTIVES = ["Awareness", "Traffic", "Engagement", "Leads", "Sales"] as const;

async function api<T>(url: string, init?: RequestInit): Promise<T> {
  const res = await fetch(url, { ...init, headers: { "Content-Type": "application/json", ...init?.headers } });
  const json = await res.json().catch(() => ({}));
  if (res.status === 401) {
    window.location.assign(new URL("/admin/login", window.location.origin));
    throw new Error("Signed out.");
  }
  if (!res.ok) throw new Error(json.message ?? `Request failed (${res.status})`);
  return json as T;
}

/* ------------------------------------------------------------ generic list editor */

function ListEditor<T>({
  items,
  onChange,
  title,
  blank,
  describe,
  render,
}: {
  items: T[];
  onChange: (items: T[]) => void;
  title: string;
  blank: () => T;
  describe: (item: T) => { name: string; meta: string; demo?: boolean };
  render: (item: T, set: (patch: Partial<T>) => void) => React.ReactNode;
}) {
  const [open, setOpen] = useState<number | null>(null);
  const move = (i: number, d: number) => {
    const j = i + d;
    if (j < 0 || j >= items.length) return;
    const next = [...items];
    [next[i], next[j]] = [next[j], next[i]];
    onChange(next);
    setOpen(open === i ? j : open);
  };
  return (
    <div>
      <div className="flex items-center justify-between">
        <h3 className="font-display text-2xl">{title}</h3>
        <button
          type="button"
          className="btn btn-primary h-9 px-4 text-[0.65rem]"
          onClick={() => {
            onChange([blank(), ...items]);
            setOpen(0);
          }}
        >
          + Add new
        </button>
      </div>
      {items.length === 0 && <p className="mt-6 border border-dashed border-line p-8 text-center text-sm text-stone">Nothing here yet.</p>}
      <ul className="mt-5 space-y-3">
        {items.map((item, i) => {
          const d = describe(item);
          const isOpen = open === i;
          return (
            <li key={i} className={`border bg-paper transition-colors ${isOpen ? "border-ink" : "border-line"}`}>
              <div className="flex items-center gap-3 px-4 py-3">
                <button type="button" className="flex-1 text-left" onClick={() => setOpen(isOpen ? null : i)} aria-expanded={isOpen}>
                  <span className="block font-medium">
                    {d.name || <em className="text-stone">Untitled</em>}
                    {d.demo && <span className="ml-2 bg-ivory px-1.5 py-0.5 text-[0.55rem] font-bold uppercase tracking-[0.16em] text-stone">Sample</span>}
                  </span>
                  <span className="block text-xs text-stone">{d.meta}</span>
                </button>
                <div className="flex items-center gap-1 text-stone">
                  <button type="button" className="h-8 w-8 hover:text-ink disabled:opacity-30" disabled={i === 0} onClick={() => move(i, -1)} aria-label="Move up">
                    ↑
                  </button>
                  <button type="button" className="h-8 w-8 hover:text-ink disabled:opacity-30" disabled={i === items.length - 1} onClick={() => move(i, 1)} aria-label="Move down">
                    ↓
                  </button>
                  <button
                    type="button"
                    className="h-8 px-2 text-xs hover:text-red"
                    onClick={() => {
                      if (window.confirm(`Delete "${d.name || "this item"}"? It disappears from the site when you publish.`)) {
                        onChange(items.filter((_, k) => k !== i));
                        setOpen(null);
                      }
                    }}
                  >
                    Delete
                  </button>
                </div>
              </div>
              {isOpen && (
                <div className="grid gap-5 border-t border-line px-4 py-5 md:grid-cols-2">
                  {render(item, (patch) => onChange(items.map((x, k) => (k === i ? { ...x, ...patch } : x))))}
                </div>
              )}
            </li>
          );
        })}
      </ul>
    </div>
  );
}

const full = (node: React.ReactNode) => <div className="md:col-span-2">{node}</div>;

/** Fills the slug from a name the first time, and keeps it editable. */
function SlugField({ value, from, onChange }: { value: string; from: string; onChange: (v: string) => void }) {
  return <Text label="Slug (id)" hint="Lowercase, numbers and dashes. Unique." value={value} placeholder={slugify(from)} onChange={(v) => onChange(slugify(v))} />;
}

/* ------------------------------------------------------------ portfolio sections */

function PortfolioEditor({ data, set }: { data: Portfolio; set: (d: Portfolio) => void }) {
  const [section, setSection] = useState<"social" | "video" | "ads" | "web" | "quotes" | "reel">("social");
  const tabs = [
    ["social", `Social media (${data.socialProjects.length})`],
    ["video", `Video editing (${data.videoWorks.length})`],
    ["ads", `Meta ads (${data.metaAds.length})`],
    ["web", `Websites (${data.websites.length})`],
    ["quotes", `Testimonials (${data.testimonials.length})`],
    ["reel", "Showreel"],
  ] as const;

  return (
    <div className="grid gap-8 lg:grid-cols-[13rem_1fr]">
      <nav aria-label="Portfolio sections" className="flex gap-2 overflow-x-auto lg:flex-col">
        {tabs.map(([id, label]) => (
          <button
            key={id}
            type="button"
            onClick={() => setSection(id)}
            className={`shrink-0 border-l-2 px-3 py-2 text-left text-sm transition-colors ${section === id ? "border-red bg-ivory font-semibold text-ink" : "border-transparent text-stone hover:text-ink"}`}
          >
            {label}
          </button>
        ))}
      </nav>

      <div>
        {section === "social" && (
          <ListEditor
            title="Social media pages"
            items={data.socialProjects}
            onChange={(socialProjects) => set({ ...data, socialProjects })}
            blank={(): SocialProject => ({ slug: "", client: "", industry: "", platforms: ["Facebook", "Instagram"], summary: "", posts: [], url: "", results: [], isDemo: false })}
            describe={(p) => ({ name: p.client, meta: [p.industry, p.platforms.join(" · ")].filter(Boolean).join(" — "), demo: p.isDemo })}
            render={(p, s) => (
              <>
                <Text label="Client" value={p.client} onChange={(client) => s({ client, slug: p.slug || slugify(client) })} />
                <SlugField value={p.slug} from={p.client} onChange={(slug) => s({ slug })} />
                <Text label="Industry" placeholder="Restaurant, Retail…" value={p.industry} onChange={(industry) => s({ industry })} />
                <Text label="Page link" placeholder="https://facebook.com/…" value={p.url} onChange={(url) => s({ url })} />
                {full(<Multi label="Platforms" options={SOCIAL_PLATFORMS} value={p.platforms} onChange={(platforms) => s({ platforms })} />)}
                {full(<Area label="Summary" value={p.summary} onChange={(summary) => s({ summary })} />)}
                {full(<ImageList value={p.posts} onChange={(posts) => s({ posts })} />)}
                {full(<Results value={p.results} onChange={(results) => s({ results })} />)}
                {full(<Check label="Sample / placeholder (shows a “Sample” badge)" value={p.isDemo} onChange={(isDemo) => s({ isDemo })} />)}
              </>
            )}
          />
        )}

        {section === "video" && (
          <ListEditor
            title="Video editing"
            items={data.videoWorks}
            onChange={(videoWorks) => set({ ...data, videoWorks })}
            blank={(): VideoWork => ({ slug: "", title: "", client: "", kind: "Reel", aspect: "9:16", source: null, summary: "", isDemo: false })}
            describe={(v) => ({ name: v.title, meta: [v.client, v.kind, v.aspect].filter(Boolean).join(" · "), demo: v.isDemo })}
            render={(v, s) => (
              <>
                <Text label="Title" value={v.title} onChange={(title) => s({ title, slug: v.slug || slugify(title) })} />
                <SlugField value={v.slug} from={v.title} onChange={(slug) => s({ slug })} />
                <Text label="Client" value={v.client} onChange={(client) => s({ client })} />
                <Text label="Kind" hint="Reel, Ad video, YouTube, Event highlight…" value={v.kind} onChange={(kind) => s({ kind })} />
                <Select label="Aspect ratio" options={ASPECTS} value={v.aspect} onChange={(aspect) => s({ aspect })} />
                {full(<VideoSourceField label="Video" folder="videos" value={v.source} onChange={(source) => s({ source })} />)}
                {full(<Area label="Summary" value={v.summary} onChange={(summary) => s({ summary })} />)}
                {full(<Check label="Sample / placeholder" value={v.isDemo} onChange={(isDemo) => s({ isDemo })} />)}
              </>
            )}
          />
        )}

        {section === "ads" && (
          <ListEditor
            title="Meta ads"
            items={data.metaAds}
            onChange={(metaAds) => set({ ...data, metaAds })}
            blank={(): MetaAd => ({ slug: "", title: "", client: "", objective: "Leads", platforms: ["Facebook", "Instagram"], aspect: "4:5", media: null, summary: "", results: [], isDemo: false })}
            describe={(a) => ({ name: a.title, meta: [a.client, a.objective, a.aspect].filter(Boolean).join(" · "), demo: a.isDemo })}
            render={(a, s) => (
              <>
                <Text label="Title" value={a.title} onChange={(title) => s({ title, slug: a.slug || slugify(title) })} />
                <SlugField value={a.slug} from={a.title} onChange={(slug) => s({ slug })} />
                <Text label="Client" value={a.client} onChange={(client) => s({ client })} />
                <Select label="Objective" options={OBJECTIVES} value={a.objective as (typeof OBJECTIVES)[number]} onChange={(objective) => s({ objective })} />
                <Select label="Aspect ratio" options={ASPECTS} value={a.aspect} onChange={(aspect) => s({ aspect })} />
                <NumberField label="Year" value={a.year} onChange={(year) => s({ year })} />
                {full(<Multi label="Placements" options={AD_PLATFORMS} value={a.platforms} onChange={(platforms) => s({ platforms })} />)}
                {full(<AdMediaField value={a.media} onChange={(media) => s({ media })} />)}
                {full(<Area label="Summary" value={a.summary} onChange={(summary) => s({ summary })} />)}
                {full(<Results value={a.results} onChange={(results) => s({ results })} />)}
                {full(<Check label="Sample / placeholder" value={a.isDemo} onChange={(isDemo) => s({ isDemo })} />)}
              </>
            )}
          />
        )}

        {section === "web" && (
          <ListEditor
            title="Websites"
            items={data.websites}
            onChange={(websites) => set({ ...data, websites })}
            blank={(): WebsiteProject => ({ slug: "", name: "", client: "", url: "", image: null, summary: "", services: [], stack: [], isDemo: false })}
            describe={(w) => ({ name: w.name, meta: [w.client, w.url].filter(Boolean).join(" · "), demo: w.isDemo })}
            render={(w, s) => (
              <>
                <Text label="Project name" value={w.name} onChange={(name) => s({ name, slug: w.slug || slugify(name) })} />
                <SlugField value={w.slug} from={w.name} onChange={(slug) => s({ slug })} />
                <Text label="Client" value={w.client} onChange={(client) => s({ client })} />
                <Text label="Live link" placeholder="https://…" value={w.url} onChange={(url) => s({ url })} />
                <Tags label="What we did" value={w.services} onChange={(services) => s({ services })} />
                <Tags label="Built with" value={w.stack} onChange={(stack) => s({ stack })} />
                <NumberField label="Year" value={w.year} onChange={(year) => s({ year })} />
                {full(<ImageField label="Screenshot (16:10, ~1600px wide)" folder="websites" value={w.image} onChange={(image) => s({ image })} />)}
                {full(<Area label="Summary" value={w.summary} onChange={(summary) => s({ summary })} />)}
                {full(<Check label="Sample / placeholder" value={w.isDemo} onChange={(isDemo) => s({ isDemo })} />)}
              </>
            )}
          />
        )}

        {section === "quotes" && (
          <div>
            <p className="mb-5 border-l-2 border-red bg-ivory px-4 py-3 text-sm text-stone">Real client quotes only, with their permission. The section stays hidden on the site while this list is empty.</p>
            <ListEditor
              title="Testimonials"
              items={data.testimonials}
              onChange={(testimonials) => set({ ...data, testimonials })}
              blank={() => ({ quote: "", name: "", role: "" })}
              describe={(t) => ({ name: t.name, meta: t.quote.slice(0, 80) })}
              render={(t, s) => (
                <>
                  {full(<Area label="Quote" value={t.quote} onChange={(quote) => s({ quote })} />)}
                  <Text label="Name" value={t.name} onChange={(name) => s({ name })} />
                  <Text label="Role / company" value={t.role} onChange={(role) => s({ role })} />
                </>
              )}
            />
          </div>
        )}

        {section === "reel" && (
          <div className="max-w-2xl">
            <h3 className="font-display text-2xl">Showreel</h3>
            <p className="mt-2 text-sm text-stone">Shown on the homepage and the video editing page. Empty hides the section.</p>
            <div className="mt-6">
              <VideoSourceField label="Showreel video" folder="videos" value={data.showreel} onChange={(showreel) => set({ ...data, showreel })} />
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

function ServicesEditor({ data, set }: { data: Services; set: (d: Services) => void }) {
  return (
    <div className="space-y-6">
      {data.services.map((sv, i) => {
        const s = (patch: Partial<Service>) => set({ services: data.services.map((x, k) => (k === i ? { ...x, ...patch } : x)) });
        return (
          <section key={sv.id} className="border border-line bg-paper p-5">
            <p className="eyebrow">
              {sv.number} / {sv.id}
            </p>
            <div className="mt-4 grid gap-5 md:grid-cols-2">
              <Text label="Title" value={sv.title} onChange={(title) => s({ title })} />
              <Text label="Tagline" value={sv.tagline} onChange={(tagline) => s({ tagline })} />
              {full(<Area label="Description" value={sv.body} onChange={(body) => s({ body })} />)}
              <Tags label="What's included" value={sv.includes} onChange={(includes) => s({ includes })} />
              <Text label="Button text" value={sv.cta} onChange={(cta) => s({ cta })} />
            </div>
          </section>
        );
      })}
    </div>
  );
}

/* ------------------------------------------------------------ app */

export function AdminApp() {
  const [tab, setTab] = useState<"portfolio" | "services" | "inbox">("portfolio");
  const [portfolio, setPortfolio] = useState<Loaded<Portfolio> | null>(null);
  const [services, setServices] = useState<Loaded<Services> | null>(null);
  const [saved, setSaved] = useState<{ portfolio: string; services: string }>({ portfolio: "", services: "" });
  const [mode, setMode] = useState<"github" | "local" | null>(null);
  const [status, setStatus] = useState<{ kind: "ok" | "error" | "busy"; text: string } | null>(null);
  const [previews, setPreviews] = useState<Record<string, string>>({});

  const load = useCallback(async () => {
    setStatus({ kind: "busy", text: "Loading…" });
    try {
      const [p, s] = await Promise.all([
        api<Loaded<Portfolio> & { mode: "github" | "local" }>("/api/admin/content?file=portfolio"),
        api<Loaded<Services>>("/api/admin/content?file=services"),
      ]);
      setPortfolio({ data: p.data, sha: p.sha });
      setServices({ data: s.data, sha: s.sha });
      setSaved({ portfolio: JSON.stringify(p.data), services: JSON.stringify(s.data) });
      setMode(p.mode);
      setStatus(null);
    } catch (err) {
      setStatus({ kind: "error", text: (err as Error).message });
    }
  }, []);

  useEffect(() => {
    // Initial fetch of the editable content.
    // eslint-disable-next-line react-hooks/set-state-in-effect -- loading remote data on mount
    load();
  }, [load]);

  const dirty = useMemo(
    () => ({
      portfolio: portfolio ? JSON.stringify(portfolio.data) !== saved.portfolio : false,
      services: services ? JSON.stringify(services.data) !== saved.services : false,
    }),
    [portfolio, services, saved],
  );
  const anyDirty = dirty.portfolio || dirty.services;

  useEffect(() => {
    if (!anyDirty) return;
    const warn = (e: BeforeUnloadEvent) => e.preventDefault();
    window.addEventListener("beforeunload", warn);
    return () => window.removeEventListener("beforeunload", warn);
  }, [anyDirty]);

  const publish = async () => {
    setStatus({ kind: "busy", text: mode === "github" ? "Committing to GitHub…" : "Saving…" });
    try {
      if (dirty.portfolio && portfolio) {
        const r = await api<{ sha: string | null }>("/api/admin/content", { method: "PUT", body: JSON.stringify({ file: "portfolio", data: portfolio.data, sha: portfolio.sha }) });
        setPortfolio({ data: portfolio.data, sha: r.sha });
        setSaved((x) => ({ ...x, portfolio: JSON.stringify(portfolio.data) }));
      }
      if (dirty.services && services) {
        const r = await api<{ sha: string | null }>("/api/admin/content", { method: "PUT", body: JSON.stringify({ file: "services", data: services.data, sha: services.sha }) });
        setServices({ data: services.data, sha: r.sha });
        setSaved((x) => ({ ...x, services: JSON.stringify(services.data) }));
      }
      setStatus({
        kind: "ok",
        text: mode === "github" ? "Published to GitHub. The site updates when the new deploy finishes (usually 1–2 minutes)." : "Saved to the local files. The dev server shows it right away.",
      });
    } catch (err) {
      setStatus({ kind: "error", text: (err as Error).message });
    }
  };

  const logout = async () => {
    if (anyDirty && !window.confirm("You have unpublished changes. Sign out anyway?")) return;
    await fetch("/api/admin/login", { method: "DELETE" });
    window.location.assign(new URL("/admin/login", window.location.origin));
  };

  return (
    <PreviewContext.Provider value={{ previews, add: (src, url) => setPreviews((p) => ({ ...p, [src]: url })) }}>
      <div className="min-h-svh bg-ivory">
        <header className="sticky top-0 z-20 border-b border-line bg-paper/95 backdrop-blur">
          <div className="mx-auto flex max-w-7xl flex-wrap items-center gap-x-6 gap-y-3 px-5 py-3">
            <div className="flex items-baseline gap-3">
              <span className="font-display text-xl tracking-[0.12em]">SIGIRI LABS</span>
              <span className="text-[0.6rem] font-semibold uppercase tracking-[0.3em] text-red">Admin</span>
            </div>
            <nav aria-label="Admin" className="flex gap-1">
              {(
                [
                  ["portfolio", "Portfolio", dirty.portfolio],
                  ["services", "Services", dirty.services],
                  ["inbox", "Inquiries", false],
                ] as const
              ).map(([id, label, isDirty]) => (
                <button
                  key={id}
                  type="button"
                  onClick={() => setTab(id)}
                  className={`relative px-3 py-2 text-xs font-semibold uppercase tracking-[0.16em] transition-colors ${tab === id ? "text-ink" : "text-stone hover:text-ink"}`}
                >
                  {label}
                  {isDirty && <span aria-label="unsaved" className="ml-1.5 inline-block h-1.5 w-1.5 rotate-45 bg-red align-middle" />}
                  {tab === id && <span aria-hidden className="absolute inset-x-3 -bottom-[0.8rem] h-px bg-red" />}
                </button>
              ))}
            </nav>
            <div className="ml-auto flex items-center gap-3">
              {mode && (
                <span className="hidden text-[0.6rem] font-semibold uppercase tracking-[0.2em] text-stone sm:inline">
                  {mode === "github" ? "Saves to GitHub" : "Local files (dev)"}
                </span>
              )}
              <a href="/" target="_blank" rel="noreferrer" className="text-xs text-stone hover:text-ink">
                View site ↗
              </a>
              <button type="button" onClick={logout} className="text-xs text-stone hover:text-red">
                Sign out
              </button>
              {tab !== "inbox" && (
                <button type="button" onClick={publish} disabled={!anyDirty || status?.kind === "busy"} className="btn btn-primary h-9 px-5 text-[0.65rem] disabled:opacity-40">
                  {anyDirty ? "Publish changes" : "All published"}
                </button>
              )}
            </div>
          </div>
          {status && (
            <div
              role={status.kind === "error" ? "alert" : "status"}
              className={`border-t px-5 py-2 text-center text-sm ${status.kind === "error" ? "border-red/30 bg-red/5 text-red" : status.kind === "ok" ? "border-line bg-paper text-ink" : "border-line bg-paper text-stone"}`}
            >
              {status.text}
              {status.kind !== "busy" && (
                <button type="button" className="ml-3 text-stone hover:text-ink" onClick={() => setStatus(null)} aria-label="Dismiss">
                  ×
                </button>
              )}
            </div>
          )}
        </header>

        <main className="mx-auto max-w-7xl px-5 py-10">
          {tab === "portfolio" && portfolio && <PortfolioEditor data={portfolio.data} set={(data) => setPortfolio({ ...portfolio, data })} />}
          {tab === "services" && services && <ServicesEditor data={services.data} set={(data) => setServices({ ...services, data })} />}
          {tab === "inbox" && <Inquiries />}
        </main>
      </div>
    </PreviewContext.Provider>
  );
}
