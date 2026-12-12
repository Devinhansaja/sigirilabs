import { NextResponse } from "next/server";
import { fail, requireAdmin } from "@/lib/admin/guard";
import { saveUpload, UPLOAD_FOLDERS, UPLOAD_MAX_BYTES, UPLOAD_TYPES, type UploadFolder } from "@/lib/admin/store";

export async function POST(request: Request) {
  const denied = await requireAdmin();
  if (denied) return denied;
  try {
    const form = await request.formData();
    const file = form.get("file");
    const folder = String(form.get("folder") ?? "");
    if (!(file instanceof File)) return NextResponse.json({ message: "No file." }, { status: 400 });
    if (!UPLOAD_FOLDERS.includes(folder as UploadFolder)) return NextResponse.json({ message: "Unknown folder." }, { status: 400 });
    if (!UPLOAD_TYPES[file.type]) return NextResponse.json({ message: "Use WebP, JPG, PNG or MP4." }, { status: 415 });
    if (file.size > UPLOAD_MAX_BYTES) {
      return NextResponse.json({ message: "Max 4 MB per file. Compress the image, or put long videos on YouTube and use the video id." }, { status: 413 });
    }
    const src = await saveUpload(folder as UploadFolder, file.name, file.type, Buffer.from(await file.arrayBuffer()));
    return NextResponse.json({ src });
  } catch (err) {
    return fail(err);
  }
}
