import { NextResponse } from "next/server";
import { fail, requireAdmin } from "@/lib/admin/guard";
import { CONTENT_FILES, readContent, usingGitHub, writeContent, type ContentFile } from "@/lib/admin/store";

const isFile = (f: unknown): f is ContentFile => typeof f === "string" && f in CONTENT_FILES;

/** Minimal shape checks so a bad save can never break the site build. */
function validate(file: ContentFile, data: unknown): string | null {
  if (!data || typeof data !== "object") return "Content must be an object.";
  const d = data as Record<string, unknown>;
  if (file === "services") {
    if (!Array.isArray(d.services) || d.services.length === 0) return "At least one service is required.";
    for (const s of d.services as Record<string, unknown>[]) {
      if (!["social", "video", "ads", "web"].includes(String(s.id))) return "Service ids must stay social / video / ads / web.";
      if (!s.title || !s.body || !Array.isArray(s.includes)) return `Service "${s.id}" needs a title, text and includes list.`;
    }
    return null;
  }
  for (const key of ["socialProjects", "videoWorks", "metaAds", "websites", "testimonials"]) {
    if (!Array.isArray(d[key])) return `${key} must be a list.`;
  }
  const slugs = new Set<string>();
  for (const key of ["socialProjects", "videoWorks", "metaAds", "websites"]) {
    for (const item of d[key] as Record<string, unknown>[]) {
      const slug = String(item.slug ?? "");
      if (!/^[a-z0-9-]+$/.test(slug)) return `Every item needs a slug (a-z, 0-9, -). Check "${item.title ?? item.name ?? item.client ?? slug}".`;
      if (slugs.has(`${key}:${slug}`)) return `Duplicate slug "${slug}".`;
      slugs.add(`${key}:${slug}`);
    }
  }
  return null;
}

export async function GET(request: Request) {
  const denied = await requireAdmin();
  if (denied) return denied;
  const file = new URL(request.url).searchParams.get("file");
  if (!isFile(file)) return NextResponse.json({ message: "Unknown file." }, { status: 400 });
  try {
    return NextResponse.json({ ...(await readContent(file)), mode: usingGitHub() ? "github" : "local" });
  } catch (err) {
    return fail(err);
  }
}

export async function PUT(request: Request) {
  const denied = await requireAdmin();
  if (denied) return denied;
  try {
    const { file, data, sha } = await request.json();
    if (!isFile(file)) return NextResponse.json({ message: "Unknown file." }, { status: 400 });
    const problem = validate(file, data);
    if (problem) return NextResponse.json({ message: problem }, { status: 422 });
    return NextResponse.json(await writeContent(file, data, typeof sha === "string" ? sha : null));
  } catch (err) {
    return fail(err);
  }
}
