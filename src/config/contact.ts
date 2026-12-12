/**
 * Contact information.
 *
 * Only real details supplied by SIGIRI LABS. Empty values are hidden, and the
 * related UI (WhatsApp button, footer, contact page, structured data) appears
 * automatically when a value is filled in.
 */
export const contact = {
  /** International format digits only, e.g. "94771234567". Leave empty to hide WhatsApp actions. */
  whatsappNumber: process.env.NEXT_PUBLIC_WHATSAPP_NUMBER || "94772069661",
  whatsappGreeting: "Hello SIGIRI LABS, I would like to know more about your services.",
  email: "sigirilabs@gmail.com",
  phone: "+94 77 206 9661",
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
    "Social Media Handling",
    "Video Editing",
    "Meta Ads",
    "Web Development",
    "Full package",
    "General inquiry",
  ],
};

export function whatsappLink(message = contact.whatsappGreeting): string | null {
  const digits = contact.whatsappNumber.replace(/\D/g, "");
  if (!digits) return null;
  return `https://wa.me/${digits}?text=${encodeURIComponent(message)}`;
}
