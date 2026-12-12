import { NextResponse } from "next/server";
import { adminConfigured, checkPassword, createSession, sessionCookie, SESSION_HOURS } from "@/lib/admin/session";

// Simple per-instance throttle: 5 attempts per IP per 10 minutes.
const attempts = new Map<string, { n: number; until: number }>();

export async function POST(request: Request) {
  if (!adminConfigured()) {
    return NextResponse.json({ message: "Admin is not set up: add ADMIN_PASSWORD and ADMIN_SESSION_SECRET." }, { status: 503 });
  }
  const ip = request.headers.get("x-forwarded-for")?.split(",")[0]?.trim() || "local";
  const now = Date.now();
  const a = attempts.get(ip);
  if (a && a.until > now && a.n >= 5) {
    return NextResponse.json({ message: "Too many attempts. Try again in a few minutes." }, { status: 429 });
  }
  let password = "";
  try {
    password = String((await request.json()).password ?? "");
  } catch {}
  if (!checkPassword(password)) {
    attempts.set(ip, { n: a && a.until > now ? a.n + 1 : 1, until: now + 10 * 60_000 });
    await new Promise((r) => setTimeout(r, 600));
    return NextResponse.json({ message: "Wrong password." }, { status: 401 });
  }
  attempts.delete(ip);
  const res = NextResponse.json({ ok: true });
  res.cookies.set(sessionCookie(createSession(), SESSION_HOURS * 3600));
  return res;
}

export async function DELETE() {
  const res = NextResponse.json({ ok: true });
  res.cookies.set(sessionCookie("", 0));
  return res;
}
