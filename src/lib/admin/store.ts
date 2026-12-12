import { randomBytes } from "node:crypto";
import { mkdir, readFile, readdir, writeFile } from "node:fs/promises";
import { join, dirname } from "node:path";

/**
 * Where the admin reads and writes.
 *
 * Production (GITHUB_TOKEN set): every save is a commit through the GitHub
 * Contents API. The host (Vercel, Netlify…) redeploys on the new commit, so
 * changes go live a minute or two later.
 *   GITHUB_TOKEN     fine-grained token with "Contents: read & write" on the repos below
 *   GITHUB_REPO      "owner/name" of this website's repo
 *   GITHUB_BRANCH    branch the site deploys from (default "main")
 *   INQUIRIES_REPO   "owner/name" of a PRIVATE repo for contact-form messages.
 *                    The website repo is public, so inquiries are never stored there:
 *                    the store refuses any repo that GitHub does not report as private.
 *
 * Local development (no GITHUB_TOKEN): reads and writes the files on disk,
 * and inquiries go to ./.inbox (git-ignored).
 */

const API = "https://api.github.com";
const ROOT = /* turbopackIgnore: true */ process.cwd();

export const usingGitHub = () => Boolean(process.env.GITHUB_TOKEN);
const canWriteLocally = () => process.env.NODE_ENV !== "production";

function gh(path: string, init?: RequestInit) {
  return fetch(`${API}${path}`, {
    ...init,
    headers: {
      Accept: "application/vnd.github+json",
      Authorization: `Bearer ${process.env.GITHUB_TOKEN}`,
      "X-GitHub-Api-Version": "2022-11-28",
      ...(init?.body ? { "Content-Type": "application/json" } : {}),
    },
    cache: "no-store",
    signal: AbortSignal.timeout(20_000),
  });
}

function siteRepo() {
  const r = process.env.GITHUB_REPO;
  if (!r || !/^[\w.-]+\/[\w.-]+$/.test(r)) throw new StoreError("GITHUB_REPO is not set (owner/name).");
  return r;
}
const branch = () => process.env.GITHUB_BRANCH || "main";

export class StoreError extends Error {
  constructor(
    message: string,
    public status = 500,
  ) {
    super(message);
  }
}

async function ghGet(repo: string, path: string, ref?: string) {
  const res = await gh(`/repos/${repo}/contents/${encodeURI(path)}${ref ? `?ref=${encodeURIComponent(ref)}` : ""}`);
  if (res.status === 404) return null;
  if (!res.ok) throw new StoreError(`GitHub read failed (${res.status}).`, 502);
  return res.json();
}

async function ghPut(repo: string, path: string, base64: string, message: string, sha?: string, ref?: string) {
  const res = await gh(`/repos/${repo}/contents/${encodeURI(path)}`, {
    method: "PUT",
    body: JSON.stringify({ message, content: base64, ...(sha ? { sha } : {}), ...(ref ? { branch: ref } : {}) }),
  });
  if (res.status === 409 || res.status === 422) {
    throw new StoreError("This file changed since you opened it. Reload the admin and try again.", 409);
  }
  if (!res.ok) throw new StoreError(`GitHub write failed (${res.status}).`, 502);
  const json = await res.json();
  return json.content?.sha as string | undefined;
}

/* ------------------------------------------------------------ content JSON */

export const CONTENT_FILES = { portfolio: "src/content/portfolio.json", services: "src/content/services.json" } as const;
export type ContentFile = keyof typeof CONTENT_FILES;

export async function readContent(file: ContentFile): Promise<{ data: unknown; sha: string | null }> {
  const path = CONTENT_FILES[file];
  if (usingGitHub()) {
    const f = await ghGet(siteRepo(), path, branch());
    if (!f) throw new StoreError(`${path} not found in the repo.`, 404);
    return { data: JSON.parse(Buffer.from(f.content, "base64").toString("utf8")), sha: f.sha };
  }
  return { data: JSON.parse(await readFile(join(/* turbopackIgnore: true */ ROOT, path), "utf8")), sha: null };
}

export async function writeContent(file: ContentFile, data: unknown, sha: string | null) {
  const path = CONTENT_FILES[file];
  const text = JSON.stringify(data, null, 2) + "\n";
  if (usingGitHub()) {
    const newSha = await ghPut(siteRepo(), path, Buffer.from(text).toString("base64"), `Admin: update ${file}`, sha ?? undefined, branch());
    return { sha: newSha ?? null };
  }
  if (!canWriteLocally()) throw new StoreError("Saving needs GITHUB_TOKEN in production.", 503);
  await writeFile(join(/* turbopackIgnore: true */ ROOT, path), text, "utf8");
  return { sha: null };
}

/* ------------------------------------------------------------ media uploads */

export const UPLOAD_FOLDERS = ["social", "videos", "ads", "websites"] as const;
export type UploadFolder = (typeof UPLOAD_FOLDERS)[number];
export const UPLOAD_TYPES: Record<string, string> = {
  "image/webp": "webp",
  "image/jpeg": "jpg",
  "image/png": "png",
  "video/mp4": "mp4",
};
/** Serverless hosts cap request bodies at ~4.5 MB; longer videos belong on YouTube. */
export const UPLOAD_MAX_BYTES = 4 * 1024 * 1024;

export async function saveUpload(folder: UploadFolder, name: string, type: string, bytes: Buffer) {
  const ext = UPLOAD_TYPES[type];
  const base =
    name
      .replace(/\.[^.]+$/, "")
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/^-+|-+$/g, "")
      .slice(0, 48) || "file";
  const file = `${base}-${randomBytes(3).toString("hex")}.${ext}`;
  const rel = `public/portfolio/${folder}/${file}`;
  if (usingGitHub()) {
    await ghPut(siteRepo(), rel, bytes.toString("base64"), `Admin: upload ${folder}/${file}`, undefined, branch());
  } else {
    if (!canWriteLocally()) throw new StoreError("Uploading needs GITHUB_TOKEN in production.", 503);
    await mkdir(join(/* turbopackIgnore: true */ ROOT, dirname(rel)), { recursive: true });
    await writeFile(join(/* turbopackIgnore: true */ ROOT, rel), bytes);
  }
  return `/portfolio/${folder}/${file}`;
}

/* ------------------------------------------------------------ inquiries */

export type StoredInquiry = {
  id: string;
  fullName: string;
  email: string;
  phone: string;
  interest: string;
  message: string;
  receivedAt: string;
  status: "new" | "read" | "done";
};

const LOCAL_INBOX = join(/* turbopackIgnore: true */ ROOT, ".inbox");

function inboxRepo() {
  const r = process.env.INQUIRIES_REPO;
  return r && /^[\w.-]+\/[\w.-]+$/.test(r) ? r : null;
}

let privateChecked: string | null = null;
async function assertPrivate(repo: string) {
  if (privateChecked === repo) return;
  const res = await gh(`/repos/${repo}`);
  if (!res.ok) throw new StoreError(`Cannot open INQUIRIES_REPO (${res.status}).`, 502);
  const info = await res.json();
  if (!info.private) throw new StoreError("INQUIRIES_REPO must be a private repository. Inquiries were not stored.", 503);
  privateChecked = repo;
}

/** Where inquiries are kept, or null when there is nowhere safe to keep them. */
export function inboxMode(): "github" | "local" | null {
  if (usingGitHub()) return inboxRepo() ? "github" : null;
  return canWriteLocally() ? "local" : null;
}

export async function storeInquiry(i: Omit<StoredInquiry, "id" | "status">) {
  const id = `${i.receivedAt.replace(/[:.]/g, "-")}-${randomBytes(3).toString("hex")}`;
  const record: StoredInquiry = { ...i, id, status: "new" };
  const text = JSON.stringify(record, null, 2) + "\n";
  const mode = inboxMode();
  if (mode === "github") {
    const repo = inboxRepo()!;
    await assertPrivate(repo);
    await ghPut(repo, `inquiries/${id}.json`, Buffer.from(text).toString("base64"), `Inquiry ${id}`);
  } else if (mode === "local") {
    await mkdir(LOCAL_INBOX, { recursive: true });
    await writeFile(join(LOCAL_INBOX, `${id}.json`), text, "utf8");
  } else {
    throw new StoreError("No inquiry inbox configured.", 503);
  }
  return id;
}

export async function listInquiries(limit = 100): Promise<StoredInquiry[]> {
  const mode = inboxMode();
  if (mode === "github") {
    const repo = inboxRepo()!;
    await assertPrivate(repo);
    const dir = await ghGet(repo, "inquiries");
    if (!dir) return [];
    const names = (dir as { name: string }[]).map((f) => f.name).filter((n) => n.endsWith(".json")).sort().reverse().slice(0, limit);
    const files = await Promise.all(names.map((n) => ghGet(repo, `inquiries/${n}`)));
    return files.filter(Boolean).map((f) => JSON.parse(Buffer.from(f.content, "base64").toString("utf8")));
  }
  if (mode === "local") {
    let names: string[] = [];
    try {
      names = (await readdir(LOCAL_INBOX)).filter((n) => n.endsWith(".json")).sort().reverse().slice(0, limit);
    } catch {
      return [];
    }
    return Promise.all(names.map(async (n) => JSON.parse(await readFile(join(LOCAL_INBOX, n), "utf8"))));
  }
  return [];
}

export async function setInquiryStatus(id: string, status: StoredInquiry["status"]) {
  if (!/^[\w-]+$/.test(id)) throw new StoreError("Bad id.", 400);
  const mode = inboxMode();
  if (mode === "github") {
    const repo = inboxRepo()!;
    await assertPrivate(repo);
    const f = await ghGet(repo, `inquiries/${id}.json`);
    if (!f) throw new StoreError("Inquiry not found.", 404);
    const rec = { ...JSON.parse(Buffer.from(f.content, "base64").toString("utf8")), status };
    await ghPut(repo, `inquiries/${id}.json`, Buffer.from(JSON.stringify(rec, null, 2) + "\n").toString("base64"), `Inquiry ${id}: ${status}`, f.sha);
  } else if (mode === "local") {
    const p = join(LOCAL_INBOX, `${id}.json`);
    const rec = { ...JSON.parse(await readFile(p, "utf8")), status };
    await writeFile(p, JSON.stringify(rec, null, 2) + "\n", "utf8");
  } else {
    throw new StoreError("No inquiry inbox configured.", 503);
  }
}
