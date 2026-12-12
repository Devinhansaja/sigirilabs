/**
 * Services and portfolio — types, plus the content loaded from JSON.
 *
 * The content itself lives in src/content/services.json and
 * src/content/portfolio.json. Edit it in the admin panel (/admin), which
 * commits those files to GitHub, or edit the JSON by hand.
 *
 * Entries marked `isDemo: true` are layout placeholders and are labelled
 * "Sample" on the site.
 *
 * Media files go in /public/portfolio/… (the admin uploads them there):
 *   social/  videos/  ads/  websites/
 *
 * Honesty rule: only fill `results` with numbers you can show (Ads Manager,
 * Meta Business Suite, analytics). Leave them empty otherwise.
 */
import servicesFile from "@/content/services.json";
import portfolioFile from "@/content/portfolio.json";

/* ---------------------------------------------------------------- services */

export type ServiceId = "social" | "video" | "ads" | "web";

export type Service = {
  id: ServiceId;
  number: string;
  title: string;
  /** One-line promise shown in the accordion header. */
  tagline: string;
  body: string;
  /** What's included — shown as tags. */
  includes: string[];
  href: string;
  cta: string;
};

export const services: Service[] = servicesFile.services as Service[];

export const serviceById = (id: ServiceId) => services.find((s) => s.id === id)!;

/* ---------------------------------------------------------------- showreel */

/**
 * Optional showreel shown on the homepage and the video page.
 * Use { type: "youtube", id: "VIDEO_ID" } or { type: "file", src: "/portfolio/videos/showreel.mp4", poster?: "…" }.
 * null hides the section.
 */
export const showreel = portfolioFile.showreel as VideoSource | null;

/* ---------------------------------------------------------------- shared types */

export type Aspect = "1:1" | "4:5" | "9:16" | "16:9";

export type VideoSource = { type: "youtube"; id: string } | { type: "file"; src: string; poster?: string };

/* ---------------------------------------------------------------- social media */

export type SocialProject = {
  slug: string;
  client: string;
  /** e.g. "Restaurant", "Retail", "Education" */
  industry: string;
  platforms: ("Facebook" | "Instagram" | "TikTok" | "LinkedIn" | "YouTube")[];
  summary: string;
  /** Up to ~6 post images in /public/portfolio/social (square or 4:5 works best). */
  posts: { src: string; alt: string }[];
  /** Link to the page you manage (optional). */
  url: string;
  results: { label: string; value: string }[];
  isDemo: boolean;
};

export const socialProjects = portfolioFile.socialProjects as SocialProject[];

/* ---------------------------------------------------------------- video editing */

export type VideoWork = {
  slug: string;
  title: string;
  client: string;
  /** e.g. "Reel", "Ad video", "YouTube", "Event highlight" */
  kind: string;
  aspect: Aspect;
  source: VideoSource | null;
  summary: string;
  isDemo: boolean;
};

export const videoWorks = portfolioFile.videoWorks as VideoWork[];

/* ---------------------------------------------------------------- meta ads */

export type AdPlatform = "Facebook" | "Instagram" | "Messenger" | "Reels" | "Stories";

export type MetaAd = {
  slug: string;
  title: string;
  client: string;
  /** e.g. "Awareness", "Traffic", "Engagement", "Leads", "Sales" */
  objective: string;
  platforms: AdPlatform[];
  aspect: Aspect;
  /** Image or video in /public/portfolio/ads. null → branded placeholder. */
  media: { type: "image"; src: string; alt: string } | { type: "video"; src: string; poster?: string; alt: string } | null;
  summary: string;
  /** Real figures only (e.g. { label: "Reach", value: "48,200" }). */
  results: { label: string; value: string }[];
  year?: number;
  isDemo: boolean;
};

export const metaAds = portfolioFile.metaAds as MetaAd[];

/* ---------------------------------------------------------------- websites */

export type WebsiteProject = {
  slug: string;
  name: string;
  client: string;
  /** Public URL. Leave empty if offline or private. */
  url: string;
  /** Screenshot in /public/portfolio/websites (16:10). null → placeholder. */
  image: { src: string; alt: string } | null;
  summary: string;
  services: string[];
  stack: string[];
  year?: number;
  isDemo: boolean;
};

export const websites = portfolioFile.websites as WebsiteProject[];

/* ---------------------------------------------------------------- testimonials */

/**
 * Real client quotes only, with their permission. The homepage section stays
 * hidden while this list is empty.
 */
export type Testimonial = { quote: string; name: string; role: string };
export const testimonials = portfolioFile.testimonials as Testimonial[];
