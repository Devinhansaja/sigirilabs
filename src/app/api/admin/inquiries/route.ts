import { NextResponse } from "next/server";
import { fail, requireAdmin } from "@/lib/admin/guard";
import { inboxMode, listInquiries, setInquiryStatus } from "@/lib/admin/store";

export async function GET() {
  const denied = await requireAdmin();
  if (denied) return denied;
  try {
    return NextResponse.json({ mode: inboxMode(), items: await listInquiries() });
  } catch (err) {
    return fail(err);
  }
}

export async function PATCH(request: Request) {
  const denied = await requireAdmin();
  if (denied) return denied;
  try {
    const { id, status } = await request.json();
    if (!["new", "read", "done"].includes(status)) return NextResponse.json({ message: "Bad status." }, { status: 400 });
    await setInquiryStatus(String(id), status);
    return NextResponse.json({ ok: true });
  } catch (err) {
    return fail(err);
  }
}
