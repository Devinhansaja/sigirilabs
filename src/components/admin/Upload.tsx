"use client";

import { createContext, useContext, useRef, useState } from "react";
import { Field } from "./fields";

export type Folder = "social" | "videos" | "ads" | "websites";

/** Uploaded files are committed to GitHub and only served after the next deploy, so keep a local preview. */
export const PreviewContext = createContext<{ previews: Record<string, string>; add: (src: string, url: string) => void }>({
  previews: {},
  add: () => {},
});

export function usePreview(src: string | undefined) {
  const { previews } = useContext(PreviewContext);
  return src ? previews[src] ?? src : undefined;
}

async function upload(file: File, folder: Folder): Promise<string> {
  const body = new FormData();
  body.set("file", file);
  body.set("folder", folder);
  const res = await fetch("/api/admin/upload", { method: "POST", body });
  const json = await res.json().catch(() => ({}));
  if (!res.ok) throw new Error(json.message ?? `Upload failed (${res.status})`);
  return json.src as string;
}

export function UploadButton({ folder, accept, onDone, label = "Upload" }: { folder: Folder; accept: string; onDone: (src: string, file: File) => void; label?: string }) {
  const input = useRef<HTMLInputElement>(null);
  const { add } = useContext(PreviewContext);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  return (
    <span className="inline-flex flex-col">
      <input
        ref={input}
        type="file"
        accept={accept}
        className="hidden"
        onChange={async (e) => {
          const file = e.target.files?.[0];
          e.target.value = "";
          if (!file) return;
          setBusy(true);
          setError("");
          try {
            const src = await upload(file, folder);
            add(src, URL.createObjectURL(file));
            onDone(src, file);
          } catch (err) {
            setError((err as Error).message);
          } finally {
            setBusy(false);
          }
        }}
      />
      <button type="button" disabled={busy} onClick={() => input.current?.click()} className="btn btn-ghost h-9 px-4 text-[0.65rem] disabled:opacity-50">
        {busy ? "Uploading…" : label}
      </button>
      {error && <span className="mt-1 text-xs text-red">{error}</span>}
    </span>
  );
}

function Thumb({ src, video }: { src: string; video?: boolean }) {
  const url = usePreview(src);
  if (!url) return null;
  return video ? (
    <video src={url} muted playsInline className="h-20 w-20 border border-line bg-ivory object-cover" />
  ) : (
    // eslint-disable-next-line @next/next/no-img-element -- admin preview of an uploaded file
    <img src={url} alt="" className="h-20 w-20 border border-line bg-ivory object-cover" />
  );
}

/** One image with alt text (website screenshot). */
export function ImageField({
  label,
  folder,
  value,
  onChange,
}: {
  label: string;
  folder: Folder;
  value: { src: string; alt: string } | null;
  onChange: (v: { src: string; alt: string } | null) => void;
}) {
  return (
    <Field label={label}>
      <div className="flex items-start gap-3">
        {value?.src && <Thumb src={value.src} />}
        <div className="flex-1 space-y-2">
          <div className="flex flex-wrap items-center gap-2">
            <UploadButton folder={folder} accept="image/webp,image/jpeg,image/png" onDone={(src) => onChange({ src, alt: value?.alt ?? "" })} />
            {value && (
              <button type="button" className="text-xs text-stone hover:text-red" onClick={() => onChange(null)}>
                Remove
              </button>
            )}
          </div>
          {value && <input className="w-full border border-line bg-paper px-3 py-2 text-sm" placeholder="Describe the image (alt text)" value={value.alt} onChange={(e) => onChange({ ...value, alt: e.target.value })} />}
        </div>
      </div>
    </Field>
  );
}

/** Several post images (social media). */
export function ImageList({ value, onChange }: { value: { src: string; alt: string }[]; onChange: (v: { src: string; alt: string }[]) => void }) {
  return (
    <Field label="Post images" hint="Up to 6, square or 4:5. WebP/JPG/PNG, max 4 MB each.">
      <div className="space-y-2">
        {value.map((p, i) => (
          <div key={p.src + i} className="flex items-center gap-3">
            <Thumb src={p.src} />
            <input className="flex-1 border border-line bg-paper px-3 py-2 text-sm" placeholder="Alt text" value={p.alt} onChange={(e) => onChange(value.map((x, k) => (k === i ? { ...x, alt: e.target.value } : x)))} />
            <button type="button" className="px-2 text-stone hover:text-red" aria-label="Remove image" onClick={() => onChange(value.filter((_, k) => k !== i))}>
              ×
            </button>
          </div>
        ))}
        {value.length < 6 && <UploadButton folder="social" accept="image/webp,image/jpeg,image/png" label="+ Add image" onDone={(src) => onChange([...value, { src, alt: "" }])} />}
      </div>
    </Field>
  );
}

export type VideoSource = { type: "youtube"; id: string } | { type: "file"; src: string; poster?: string };

/** YouTube id/link, or a small MP4 upload. */
export function VideoSourceField({ label, folder, value, onChange }: { label: string; folder: Folder; value: VideoSource | null; onChange: (v: VideoSource | null) => void }) {
  const [yt, setYt] = useState(value?.type === "youtube" ? value.id : "");
  return (
    <Field label={label} hint="Paste a YouTube link (best for anything long), or upload an MP4 up to 4 MB.">
      <div className="space-y-2">
        <input
          className="w-full border border-line bg-paper px-3 py-2 text-sm"
          placeholder="https://youtu.be/… or video id"
          value={yt}
          onChange={(e) => {
            setYt(e.target.value);
            const v = e.target.value.trim();
            const m = v.match(/(?:youtu\.be\/|v=|shorts\/|embed\/)([\w-]{11})/);
            const id = m ? m[1] : /^[\w-]{11}$/.test(v) ? v : "";
            onChange(id ? { type: "youtube", id } : null);
          }}
        />
        <div className="flex flex-wrap items-center gap-3">
          {value?.type === "file" && <Thumb src={value.src} video />}
          <UploadButton
            folder={folder}
            accept="video/mp4"
            label="Upload MP4"
            onDone={(src) => {
              setYt("");
              onChange({ type: "file", src });
            }}
          />
          {value && (
            <button
              type="button"
              className="text-xs text-stone hover:text-red"
              onClick={() => {
                setYt("");
                onChange(null);
              }}
            >
              Remove
            </button>
          )}
        </div>
      </div>
    </Field>
  );
}

export type AdMedia = { type: "image"; src: string; alt: string } | { type: "video"; src: string; poster?: string; alt: string } | null;

export function AdMediaField({ value, onChange }: { value: AdMedia; onChange: (v: AdMedia) => void }) {
  return (
    <Field label="Ad creative" hint="Image (WebP/JPG/PNG) or MP4, max 4 MB.">
      <div className="flex items-start gap-3">
        {value && <Thumb src={value.src} video={value.type === "video"} />}
        <div className="flex-1 space-y-2">
          <div className="flex flex-wrap items-center gap-2">
            <UploadButton
              folder="ads"
              accept="image/webp,image/jpeg,image/png,video/mp4"
              onDone={(src, file) => onChange(file.type === "video/mp4" ? { type: "video", src, alt: value?.alt ?? "" } : { type: "image", src, alt: value?.alt ?? "" })}
            />
            {value && (
              <button type="button" className="text-xs text-stone hover:text-red" onClick={() => onChange(null)}>
                Remove
              </button>
            )}
          </div>
          {value && <input className="w-full border border-line bg-paper px-3 py-2 text-sm" placeholder="Describe the creative (alt text)" value={value.alt} onChange={(e) => onChange({ ...value, alt: e.target.value })} />}
        </div>
      </div>
    </Field>
  );
}
