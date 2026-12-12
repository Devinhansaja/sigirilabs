"use client";

import { useState } from "react";

/* Small form building blocks for the admin. Everything is plain controlled inputs. */

export const inputCls =
  "w-full border border-line bg-paper px-3 py-2 text-sm text-ink outline-none transition-colors focus:border-ink";

export function Field({ label, hint, children }: { label: string; hint?: string; children: React.ReactNode }) {
  return (
    <label className="block">
      <span className="mb-1.5 block text-[0.62rem] font-semibold uppercase tracking-[0.2em] text-stone">{label}</span>
      {children}
      {hint && <span className="mt-1 block text-xs text-stone">{hint}</span>}
    </label>
  );
}

export function Text({ label, hint, value, onChange, placeholder }: { label: string; hint?: string; value: string; onChange: (v: string) => void; placeholder?: string }) {
  return (
    <Field label={label} hint={hint}>
      <input className={inputCls} value={value ?? ""} placeholder={placeholder} onChange={(e) => onChange(e.target.value)} />
    </Field>
  );
}

export function Area({ label, hint, value, onChange, rows = 3 }: { label: string; hint?: string; value: string; onChange: (v: string) => void; rows?: number }) {
  return (
    <Field label={label} hint={hint}>
      <textarea className={`${inputCls} resize-y`} rows={rows} value={value ?? ""} onChange={(e) => onChange(e.target.value)} />
    </Field>
  );
}

export function NumberField({ label, value, onChange }: { label: string; value: number | undefined; onChange: (v: number | undefined) => void }) {
  return (
    <Field label={label}>
      <input
        className={inputCls}
        inputMode="numeric"
        value={value ?? ""}
        onChange={(e) => {
          const n = parseInt(e.target.value.replace(/\D/g, ""), 10);
          onChange(Number.isFinite(n) ? n : undefined);
        }}
      />
    </Field>
  );
}

export function Select<T extends string>({ label, value, options, onChange }: { label: string; value: T; options: readonly T[]; onChange: (v: T) => void }) {
  return (
    <Field label={label}>
      <select className={inputCls} value={value} onChange={(e) => onChange(e.target.value as T)}>
        {options.map((o) => (
          <option key={o} value={o}>
            {o}
          </option>
        ))}
      </select>
    </Field>
  );
}

export function Multi<T extends string>({ label, value, options, onChange }: { label: string; value: T[]; options: readonly T[]; onChange: (v: T[]) => void }) {
  return (
    <Field label={label}>
      <div className="flex flex-wrap gap-2">
        {options.map((o) => {
          const on = value.includes(o);
          return (
            <button
              key={o}
              type="button"
              onClick={() => onChange(on ? value.filter((x) => x !== o) : [...value, o])}
              className={`border px-3 py-1.5 text-xs font-medium transition-colors ${on ? "border-ink bg-ink text-paper" : "border-line text-stone hover:border-ink"}`}
            >
              {o}
            </button>
          );
        })}
      </div>
    </Field>
  );
}

export function Check({ label, value, onChange }: { label: string; value: boolean; onChange: (v: boolean) => void }) {
  return (
    <label className="flex cursor-pointer items-center gap-2 text-sm">
      <input type="checkbox" className="h-4 w-4 accent-[var(--color-red)]" checked={value} onChange={(e) => onChange(e.target.checked)} />
      {label}
    </label>
  );
}

/** A list of short strings, edited as one comma-separated line. */
export function Tags({ label, hint, value, onChange }: { label: string; hint?: string; value: string[]; onChange: (v: string[]) => void }) {
  const [text, setText] = useState(value.join(", "));
  return (
    <Field label={label} hint={hint ?? "Separate with commas"}>
      <input
        className={inputCls}
        value={text}
        onChange={(e) => {
          setText(e.target.value);
          onChange(
            e.target.value
              .split(",")
              .map((s) => s.trim())
              .filter(Boolean),
          );
        }}
      />
    </Field>
  );
}

/** Real figures only — label / value pairs. */
export function Results({ value, onChange }: { value: { label: string; value: string }[]; onChange: (v: { label: string; value: string }[]) => void }) {
  return (
    <Field label="Results" hint="Only real numbers you can show (Ads Manager, Insights, analytics). Leave empty otherwise.">
      <div className="space-y-2">
        {value.map((r, i) => (
          <div key={i} className="flex gap-2">
            <input className={inputCls} placeholder="Label, e.g. Reach" value={r.label} onChange={(e) => onChange(value.map((x, k) => (k === i ? { ...x, label: e.target.value } : x)))} />
            <input className={inputCls} placeholder="Value, e.g. 48,200" value={r.value} onChange={(e) => onChange(value.map((x, k) => (k === i ? { ...x, value: e.target.value } : x)))} />
            <button type="button" className="px-2 text-stone hover:text-red" aria-label="Remove result" onClick={() => onChange(value.filter((_, k) => k !== i))}>
              ×
            </button>
          </div>
        ))}
        <button type="button" className="text-xs font-semibold uppercase tracking-[0.16em] text-red" onClick={() => onChange([...value, { label: "", value: "" }])}>
          + Add result
        </button>
      </div>
    </Field>
  );
}

export const slugify = (s: string) =>
  s
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 60);
