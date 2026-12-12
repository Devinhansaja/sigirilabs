/**
 * Brand identity. Edit freely — every page reads from here.
 */
export const brand = {
  name: "SIGIRI LABS",
  wordmark: "Sigirilabs.",
  tagline: "Ancient Intelligence. Future Innovation.",
  preloaderLine: "Where Heritage Meets the Future",
  description:
    "SIGIRI LABS is a social media, Meta ads and web development studio — and an academy that teaches the same skills. Inspired by the timeless ingenuity of Sri Lanka.",
  /** Set NEXT_PUBLIC_SITE_URL in production (e.g. https://sigirilabs.lk). Used for canonical URLs, sitemap and Open Graph. */
  siteUrl: process.env.NEXT_PUBLIC_SITE_URL ?? "http://localhost:3000",
  colors: {
    white: "#FFFFFF",
    ivory: "#F8F5EF",
    ink: "#1C1C1C",
    stone: "#77736D",
    gold: "#B88C51",
    terracotta: "#A65332",
    forest: "#344C3A",
    sand: "#D4B898",
    maroon: "#692B27",
  },
} as const;

export const navigation = [
  { label: "Home", href: "/" },
  { label: "About", href: "/about" },
  { label: "Our Work", href: "/work" },
  { label: "Technology", href: "/technology" },
  { label: "Lecturers", href: "/lecturers" },
  { label: "Courses", href: "/courses" },
  { label: "Contact", href: "/contact" },
] as const;
