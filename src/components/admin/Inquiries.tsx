"use client";

import { useCallback, useEffect, useState } from "react";

type Item = {
  id: string;
  fullName: string;
  email: string;
  phone: string;
  interest: string;
  message: string;
  receivedAt: string;
  status: "new" | "read" | "done";
};

const fmt = (iso: string) => new Date(iso).toLocaleString(undefined, { dateStyle: "medium", timeStyle: "short" });

export function Inquiries() {
  const [items, setItems] = useState<Item[] | null>(null);
  const [mode, setMode] = useState<"github" | "local" | null>(null);
  const [filter, setFilter] = useState<"all" | Item["status"]>("all");
  const [error, setError] = useState("");

  const load = useCallback(async () => {
    setError("");
    try {
      const res = await fetch("/api/admin/inquiries", { cache: "no-store" });
      const json = await res.json();
      if (!res.ok) throw new Error(json.message ?? "Could not load inquiries.");
      setItems(json.items);
      setMode(json.mode);
    } catch (err) {
      setError((err as Error).message);
      setItems([]);
    }
  }, []);

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect -- loading remote data on mount
    load();
  }, [load]);

  const setStatus = async (id: string, status: Item["status"]) => {
    setItems((xs) => xs?.map((x) => (x.id === id ? { ...x, status } : x)) ?? null);
    const res = await fetch("/api/admin/inquiries", { method: "PATCH", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ id, status }) });
    if (!res.ok) {
      setError((await res.json().catch(() => ({}))).message ?? "Could not update.");
      load();
    }
  };

  const shown = (items ?? []).filter((x) => filter === "all" || x.status === filter);
  const counts = { new: 0, read: 0, done: 0, ...Object.fromEntries(["new", "read", "done"].map((s) => [s, (items ?? []).filter((x) => x.status === s).length])) };

  return (
    <div>
      <div className="flex flex-wrap items-center justify-between gap-4">
        <h3 className="font-display text-2xl">Inquiries</h3>
        <div className="flex items-center gap-2">
          {(["all", "new", "read", "done"] as const).map((f) => (
            <button
              key={f}
              type="button"
              onClick={() => setFilter(f)}
              className={`border px-3 py-1.5 text-xs font-medium capitalize ${filter === f ? "border-ink bg-ink text-paper" : "border-line text-stone hover:border-ink"}`}
            >
              {f}
              {f !== "all" && ` (${counts[f]})`}
            </button>
          ))}
          <button type="button" onClick={load} className="ml-2 text-xs text-stone hover:text-ink">
            Refresh
          </button>
        </div>
      </div>

      {mode === null && items !== null && !error && (
        <div className="mt-6 border-l-2 border-red bg-paper p-5 text-sm leading-relaxed text-stone">
          <p className="font-semibold text-ink">The inbox is not connected.</p>
          <p className="mt-2">
            Create a <strong>private</strong> GitHub repo (for example <code>sigirilabs-inbox</code>), give the admin token access to it, and set{" "}
            <code>INQUIRIES_REPO=owner/name</code> on the host. The website repo is public, so messages are never stored there.
          </p>
        </div>
      )}
      {error && <p className="mt-6 text-sm text-red">{error}</p>}
      {items === null && <p className="mt-6 text-sm text-stone">Loading…</p>}
      {items && items.length > 0 && shown.length === 0 && <p className="mt-6 text-sm text-stone">Nothing in this filter.</p>}
      {items && items.length === 0 && mode && !error && <p className="mt-6 border border-dashed border-line p-8 text-center text-sm text-stone">No inquiries yet.</p>}

      <ul className="mt-6 space-y-3">
        {shown.map((x) => (
          <li key={x.id} className={`border bg-paper p-5 ${x.status === "new" ? "border-ink" : "border-line"}`}>
            <div className="flex flex-wrap items-start justify-between gap-3">
              <div>
                <p className="font-medium">
                  {x.status === "new" && <span aria-label="new" className="mr-2 inline-block h-1.5 w-1.5 rotate-45 bg-red align-middle" />}
                  {x.fullName}
                  <span className="ml-3 text-xs font-normal uppercase tracking-[0.14em] text-stone">{x.interest}</span>
                </p>
                <p className="mt-1 text-sm">
                  <a className="link-underline" href={`mailto:${x.email}`}>
                    {x.email}
                  </a>
                  {x.phone && (
                    <>
                      {" · "}
                      <a className="link-underline" href={`tel:${x.phone.replace(/[^\d+]/g, "")}`}>
                        {x.phone}
                      </a>
                    </>
                  )}
                </p>
              </div>
              <div className="flex items-center gap-2">
                <span className="text-xs text-stone">{fmt(x.receivedAt)}</span>
                <select
                  aria-label="Status"
                  className="border border-line bg-paper px-2 py-1 text-xs"
                  value={x.status}
                  onChange={(e) => setStatus(x.id, e.target.value as Item["status"])}
                >
                  <option value="new">New</option>
                  <option value="read">Read</option>
                  <option value="done">Done</option>
                </select>
              </div>
            </div>
            <p className="mt-3 whitespace-pre-wrap text-sm leading-relaxed text-stone">{x.message}</p>
          </li>
        ))}
      </ul>
    </div>
  );
}
