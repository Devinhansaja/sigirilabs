import type { MetadataRoute } from "next";
import { brand } from "@/config/brand";

export default function sitemap(): MetadataRoute.Sitemap {
  const base = brand.siteUrl.replace(/\/$/, "");
  const pages = ["", "/about", "/services", "/contact", "/work", "/work/social-media", "/work/video-editing", "/work/meta-ads", "/work/websites"].map((p) => ({
    url: `${base}${p || "/"}`,
    changeFrequency: "monthly" as const,
    priority: p === "" ? 1 : 0.8,
  }));
  return pages;
}
