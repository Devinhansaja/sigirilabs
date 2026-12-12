import { NextResponse } from "next/server";
import { validateInquiry, type Inquiry } from "@/lib/inquiry";
import { inboxMode, storeInquiry } from "@/lib/admin/store";

/**
 * POST /api/inquiry — server-side inquiry submission.
 *
 * Delivery is NOT simulated. Configure at least one channel:
 *   INQUIRIES_REPO (+ GITHUB_TOKEN) — stored in a PRIVATE GitHub repo and shown in /admin
 *                          (in local development they go to ./.inbox instead).
 *   INQUIRY_WEBHOOK_URL  — the validated inquiry is POSTed as JSON to this URL
 *                          (e.g. a Zapier/Make/n8n webhook, a CRM endpoint or your own service).
 *   INQUIRY_WEBHOOK_SECRET (optional) — sent as the `X-Webhook-Secret` header.
 * Without any channel the endpoint answers 503 { code: "not_configured" } and
 * the form tells the visitor honestly that online inquiries are not yet connected.
 */
export async function POST(request: Request) {
  let data: Partial<Inquiry> & { company?: string };
  try {
    data = await request.json();
  } catch {
    return NextResponse.json({ code: "bad_request", message: "Invalid request body." }, { status: 400 });
  }

  // Honeypot: real visitors never fill this hidden field.
  if (data.company) return NextResponse.json({ code: "ok" }, { status: 200 });

  const errors = validateInquiry(data);
  if (Object.keys(errors).length) {
    return NextResponse.json({ code: "invalid", errors }, { status: 422 });
  }

  const url = process.env.INQUIRY_WEBHOOK_URL;
  const inbox = inboxMode();
  if (!url && !inbox) {
    return NextResponse.json(
      { code: "not_configured", message: "Online inquiries are not connected yet." },
      { status: 503 },
    );
  }

  const payload = {
    fullName: data.fullName!.trim(),
    email: data.email!.trim(),
    phone: (data.phone ?? "").trim(),
    interest: data.interest!.trim(),
    message: data.message!.trim(),
    receivedAt: new Date().toISOString(),
  };

  // Deliver to every configured channel; succeed only if at least one really took it.
  const results = await Promise.allSettled([
    inbox ? storeInquiry(payload) : Promise.reject(new Error("no inbox")),
    url
      ? fetch(url, {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            ...(process.env.INQUIRY_WEBHOOK_SECRET ? { "X-Webhook-Secret": process.env.INQUIRY_WEBHOOK_SECRET } : {}),
          },
          body: JSON.stringify({ ...payload, source: "sigirilabs-website" }),
          signal: AbortSignal.timeout(10_000),
        }).then((res) => {
          if (!res.ok) throw new Error(`Webhook responded ${res.status}`);
        })
      : Promise.reject(new Error("no webhook")),
  ]);
  const delivered = (inbox && results[0].status === "fulfilled") || (url && results[1].status === "fulfilled");
  if (!delivered) {
    console.error("[inquiry] delivery failed", results);
    return NextResponse.json({ code: "delivery_failed", message: "We could not deliver your inquiry. Please try again." }, { status: 502 });
  }

  return NextResponse.json({ code: "ok" }, { status: 200 });
}
