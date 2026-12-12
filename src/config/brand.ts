/**
 * Brand identity. Edit freely — every page reads from here.
 */
export const brand = {
  name: "SIGIRI LABS",
  wordmark: "Sigirilabs.",
  tagline: "Ancient Intelligence. Future Innovation.",
  preloaderLine: "Where Heritage Meets the Future",
  description:
    "SIGIRI LABS is a Sri Lankan digital studio for social media handling, video editing, Meta ads and web development — ancient craft for modern brands.",
  /** Set NEXT_PUBLIC_SITE_URL in production (e.g. https://sigirilabs.lk). Used for canonical URLs, sitemap and Open Graph. */
  siteUrl: process.env.NEXT_PUBLIC_SITE_URL ?? "http://localhost:3000",
  colors: {
    white: "#FFFFFF",
    limestone: "#F4F3F0",
    ink: "#121212",
    stone: "#5E5E5E",
    red: "#B3261E",
  },
} as const;

export const navigation = [
  { label: "Home", href: "/" },
  { label: "About", href: "/about" },
  { label: "Services", href: "/services" },
  { label: "Our Work", href: "/work" },
  { label: "Why Us", href: "/#advantage" },
  { label: "Contact", href: "/contact" },
] as const;
