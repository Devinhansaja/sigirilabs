"use client";

import { useEffect, useId, useRef, useState, type FormEvent } from "react";
import { contact, whatsappLink } from "@/config/contact";
import { validateInquiry, type Inquiry, type InquiryErrors } from "@/lib/inquiry";

type Status =
  | { kind: "idle" }
  | { kind: "submitting" }
  | { kind: "success" }
  | { kind: "not_configured" }
  | { kind: "error"; message: string };

const empty: Inquiry = { fullName: "", email: "", phone: "", interest: "", message: "", course: "" };

function FieldError({ id, message }: { id: string; message?: string }) {
  if (!message) return null;
  return (
    <p id={id} className="mt-2 text-xs text-terracotta">
      {message}
    </p>
  );
}

/**
 * Accessible inquiry form with client + server validation.
 * Success is only shown when the server confirms delivery — never simulated.
 */
export function ContactForm({ compact = false }: { compact?: boolean }) {
  const [values, setValues] = useState<Inquiry>(empty);
  const [errors, setErrors] = useState<InquiryErrors>({});
  const [touched, setTouched] = useState<Partial<Record<keyof Inquiry, boolean>>>({});
  const [status, setStatus] = useState<Status>({ kind: "idle" });
  const [honeypot, setHoneypot] = useState("");
  const formRef = useRef<HTMLFormElement>(null);
  const statusRef = useRef<HTMLDivElement>(null);
  const uid = useId();
  const wa = whatsappLink();

  // Pre-fill from links such as /contact?interest=Web%20Technologies&course=...
  // (read after hydration so server and client markup match).
  useEffect(() => {
    const p = new URLSearchParams(window.location.search);
    const interest = p.get("interest");
    const course = p.get("course");
    if (interest || course) {
      // eslint-disable-next-line react-hooks/set-state-in-effect -- one-time sync from the URL (external state) after hydration
      setValues((v) => ({
        ...v,
        interest: interest && contact.interests.includes(interest) ? interest : v.interest,
        course: course ?? "",
        message: course && !v.message ? `I would like to know more about the course: ${course.replace(/-/g, " ")}.` : v.message,
      }));
    }
  }, []);

  const set = (k: keyof Inquiry) => (e: { target: { value: string } }) => {
    const next = { ...values, [k]: e.target.value };
    setValues(next);
    if (touched[k]) setErrors(validateInquiry(next));
  };
  const blur = (k: keyof Inquiry) => () => {
    setTouched((t) => ({ ...t, [k]: true }));
    setErrors(validateInquiry(values));
  };

  const onSubmit = async (e: FormEvent) => {
    e.preventDefault();
    const errs = validateInquiry(values);
    setErrors(errs);
    setTouched({ fullName: true, email: true, phone: true, interest: true, message: true });
    if (Object.keys(errs).length) {
      const first = Object.keys(errs)[0];
      formRef.current?.querySelector<HTMLElement>(`[name="${first}"]`)?.focus();
      return;
    }
    setStatus({ kind: "submitting" });
    try {
      const res = await fetch("/api/inquiry", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ ...values, company: honeypot }),
      });
      const json = await res.json().catch(() => ({}));
      if (res.ok && json.code === "ok") {
        setStatus({ kind: "success" });
        setValues(empty);
        setTouched({});
      } else if (json.code === "not_configured") {
        setStatus({ kind: "not_configured" });
      } else if (json.code === "invalid" && json.errors) {
        setErrors(json.errors);
        setStatus({ kind: "error", message: "Please correct the highlighted fields." });
      } else {
        setStatus({ kind: "error", message: json.message ?? "Something went wrong. Please try again." });
      }
    } catch {
      setStatus({ kind: "error", message: "Network error — please check your connection and try again." });
    }
    requestAnimationFrame(() => statusRef.current?.focus());
  };

  const field = (k: keyof Inquiry) => ({
    id: `${uid}-${k}`,
    name: k,
    value: values[k] ?? "",
    onChange: set(k),
    onBlur: blur(k),
    "aria-invalid": Boolean(touched[k] && errors[k]),
    "aria-describedby": touched[k] && errors[k] ? `${uid}-${k}-err` : undefined,
  });

  const err = (k: keyof Inquiry) => <FieldError id={`${uid}-${k}-err`} message={touched[k] ? errors[k] : undefined} />;

  const label = "text-[0.62rem] font-semibold uppercase tracking-[0.24em] text-stone";

  return (
    <form ref={formRef} onSubmit={onSubmit} noValidate className="interactive" aria-describedby={`${uid}-req`}>
      <p id={`${uid}-req`} className="sr-only">
        Fields marked with an asterisk are required.
      </p>
      <div className={`grid gap-x-8 gap-y-6 ${compact ? "" : "sm:grid-cols-2"}`}>
        <div>
          <label htmlFor={`${uid}-fullName`} className={label}>
            Full Name *
          </label>
          <input {...field("fullName")} type="text" autoComplete="name" required className="field" />
          {err("fullName")}
        </div>
        <div>
          <label htmlFor={`${uid}-email`} className={label}>
            Email Address *
          </label>
          <input {...field("email")} type="email" autoComplete="email" required className="field" />
          {err("email")}
        </div>
        <div>
          <label htmlFor={`${uid}-phone`} className={label}>
            Phone Number
          </label>
          <input {...field("phone")} type="tel" autoComplete="tel" className="field" />
          {err("phone")}
        </div>
        <div>
          <label htmlFor={`${uid}-interest`} className={label}>
            Area of Interest *
          </label>
          <select {...field("interest")} required className="field cursor-pointer">
            <option value="">Select an area…</option>
            {contact.interests.map((i) => (
              <option key={i} value={i}>
                {i}
              </option>
            ))}
          </select>
          {err("interest")}
        </div>
        <div className={compact ? "" : "sm:col-span-2"}>
          <label htmlFor={`${uid}-message`} className={label}>
            Message *
          </label>
          <textarea {...field("message")} rows={compact ? 3 : 4} required className="field resize-y" />
          {err("message")}
        </div>
      </div>
      {/* Honeypot */}
      <div aria-hidden className="absolute -left-[9999px] h-px w-px overflow-hidden">
        <label>
          Company
          <input tabIndex={-1} autoComplete="off" value={honeypot} onChange={(e) => setHoneypot(e.target.value)} name="company" />
        </label>
      </div>

      <div className="mt-8 flex flex-wrap items-center gap-4">
        <button type="submit" className="btn btn-primary disabled:opacity-60" disabled={status.kind === "submitting"} aria-busy={status.kind === "submitting"}>
          {status.kind === "submitting" ? (
            <>
              <span aria-hidden className="h-3 w-3 animate-spin rounded-full border border-paper border-t-transparent" />
              Sending…
            </>
          ) : (
            "Submit Inquiry"
          )}
        </button>
        {wa && (
          <a href={wa} target="_blank" rel="noopener noreferrer" className="btn btn-ghost">
            WhatsApp us
          </a>
        )}
      </div>

      <div ref={statusRef} tabIndex={-1} role="status" aria-live="polite" className="mt-6 outline-none">
        {status.kind === "success" && (
          <p className="border-l-2 border-forest bg-ivory px-4 py-3 text-sm text-forest">
            Thank you — your inquiry has been received. Our team will get back to you.
          </p>
        )}
        {status.kind === "not_configured" && (
          <p className="border-l-2 border-terracotta bg-ivory px-4 py-3 text-sm text-ink">
            Your message has <strong>not</strong> been sent: online inquiries are not connected yet.{" "}
            {wa ? "Please reach us on WhatsApp instead." : "Please try again later."}
          </p>
        )}
        {status.kind === "error" && (
          <p role="alert" className="border-l-2 border-terracotta bg-ivory px-4 py-3 text-sm text-terracotta">
            {status.message}
          </p>
        )}
      </div>
    </form>
  );
}
