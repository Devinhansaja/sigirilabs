/** Shared (client + server) validation for the inquiry form. */
export type Inquiry = {
  fullName: string;
  email: string;
  phone: string;
  interest: string;
  message: string;
  course?: string;
};

export type InquiryErrors = Partial<Record<keyof Inquiry, string>>;

const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
const PHONE = /^[+()\d\s-]{7,20}$/;

export function validateInquiry(v: Partial<Inquiry>): InquiryErrors {
  const e: InquiryErrors = {};
  const name = (v.fullName ?? "").trim();
  if (name.length < 2) e.fullName = "Please enter your full name.";
  else if (name.length > 120) e.fullName = "Please keep your name under 120 characters.";
  const email = (v.email ?? "").trim();
  if (!email) e.email = "Please enter your email address.";
  else if (!EMAIL.test(email) || email.length > 200) e.email = "Please enter a valid email address, e.g. name@example.com.";
  const phone = (v.phone ?? "").trim();
  if (phone && !PHONE.test(phone)) e.phone = "Please enter a valid phone number (digits, spaces, + and - only).";
  if (!(v.interest ?? "").trim()) e.interest = "Please choose an area of interest.";
  const msg = (v.message ?? "").trim();
  if (msg.length < 10) e.message = "Please write a short message (at least 10 characters).";
  else if (msg.length > 3000) e.message = "Please keep your message under 3000 characters.";
  return e;
}
