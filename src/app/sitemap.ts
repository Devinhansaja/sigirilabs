import type { MetadataRoute } from "next";
import { brand } from "@/config/brand";
import { courses } from "@/config/courses";
import { lecturers } from "@/config/lecturers";

export default function sitemap(): MetadataRoute.Sitemap {
  const base = brand.siteUrl.replace(/\/$/, "");
  const pages = ["", "/about", "/technology", "/lecturers", "/courses", "/contact", "/work", "/work/meta-ads", "/work/websites", "/work/recordings"].map((p) => ({
    url: `${base}${p || "/"}`,
    changeFrequency: "monthly" as const,
    priority: p === "" ? 1 : 0.8,
  }));
  return [
    ...pages,
    ...courses.map((c) => ({ url: `${base}/courses/${c.slug}`, changeFrequency: "monthly" as const, priority: 0.7 })),
    // Demo lecturer profiles are excluded until real profiles exist.
    ...lecturers.filter((l) => !l.isDemo).map((l) => ({ url: `${base}/lecturers/${l.slug}`, changeFrequency: "monthly" as const, priority: 0.6 })),
  ];
}
