import { NextResponse } from "next/server";
import { validateInquiry, type Inquiry } from "@/lib/inquiry";

/**
 * POST /api/inquiry — server-side inquiry submission.
 *
 * Delivery is NOT simulated. Configure ONE of the following environment variables:
 *   INQUIRY_WEBHOOK_URL  — the validated inquiry is POSTed as JSON to this URL
 *                          (e.g. a Zapier/Make/n8n webhook, a CRM endpoint or your own service).
 *   INQUIRY_WEBHOOK_SECRET (optional) — sent as the `X-Webhook-Secret` header.
 * Without configuration the endpoint answers 503 { code: "not_configured" } and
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
  if (!url) {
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
    course: (data.course ?? "").trim() || undefined,
    receivedAt: new Date().toISOString(),
    source: "sigirilabs-website",
  };

  try {
    const res = await fetch(url, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        ...(process.env.INQUIRY_WEBHOOK_SECRET ? { "X-Webhook-Secret": process.env.INQUIRY_WEBHOOK_SECRET } : {}),
      },
      body: JSON.stringify(payload),
      signal: AbortSignal.timeout(10_000),
    });
    if (!res.ok) throw new Error(`Webhook responded ${res.status}`);
  } catch (err) {
    console.error("[inquiry] delivery failed", err);
    return NextResponse.json({ code: "delivery_failed", message: "We could not deliver your inquiry. Please try again." }, { status: 502 });
  }

  return NextResponse.json({ code: "ok" }, { status: 200 });
}
