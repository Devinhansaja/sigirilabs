/**
 * Contact information.
 *
 * Intentionally EMPTY: no phone numbers, emails or addresses have been invented.
 * Fill in the real values and the related UI (WhatsApp button, footer, contact
 * page, structured data) appears automatically. Empty values are hidden.
 */
export const contact = {
  /** International format digits only, e.g. "94771234567". Leave empty to hide WhatsApp actions. */
  whatsappNumber: process.env.NEXT_PUBLIC_WHATSAPP_NUMBER ?? "",
  whatsappGreeting: "Hello SIGIRI LABS, I would like to know more about your services.",
  email: "",
  phone: "",
  address: "",
  openingHours: "",
  social: [
    // { label: "Facebook", href: "https://facebook.com/..." },
    // { label: "Instagram", href: "https://instagram.com/..." },
    // { label: "LinkedIn", href: "https://linkedin.com/company/..." },
    // { label: "YouTube", href: "https://youtube.com/@..." },
  ] as { label: string; href: string }[],
  /** Options offered in the inquiry form "Area of interest" field. */
  interests: [
    "Social Media & Meta Ads",
    "Web Development",
    "Artificial Intelligence",
    "Software Development",
    "Web Technologies",
    "Digital Innovation",
    "Creative Technologies",
    "Practical Skills",
    "General inquiry",
  ],
};

export function whatsappLink(message = contact.whatsappGreeting): string | null {
  const digits = contact.whatsappNumber.replace(/\D/g, "");
  if (!digits) return null;
  return `https://wa.me/${digits}?text=${encodeURIComponent(message)}`;
}
