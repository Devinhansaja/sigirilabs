/**
 * Services and portfolio — everything on the homepage services/work sections,
 * /services and /work/* comes from this file.
 *
 * Entries marked `isDemo: true` are layout placeholders and are labelled
 * "Sample" on the site. Replace them with real work and set `isDemo: false`
 * (or delete them).
 *
 * Media files go in /public/portfolio/…:
 *   public/portfolio/social/<file>.webp     social media posts / page screenshots
 *   public/portfolio/videos/<file>.mp4      edited videos (or use a YouTube id)
 *   public/portfolio/ads/<file>.webp|.mp4   Meta ad creatives
 *   public/portfolio/websites/<file>.webp   website screenshots (~1600px wide, 16:10)
 *
 * Honesty rule: only fill `results` with numbers you can show (Ads Manager,
 * Meta Business Suite, analytics). Leave them empty otherwise.
 */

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

export const services: Service[] = [
  {
    id: "social",
    number: "01",
    title: "Social Media Handling",
    tagline: "Your pages, run properly — every day.",
    body: "We plan, design and publish your content, reply to your audience and keep your brand consistent across Facebook, Instagram and TikTok, so your pages grow while you run your business.",
    includes: ["Content calendar", "Post & story design", "Captions", "Community replies", "Page setup", "Monthly report"],
    href: "/work/social-media",
    cta: "See social work",
  },
  {
    id: "video",
    number: "02",
    title: "Video Editing",
    tagline: "Thumb-stopping reels, ads and stories.",
    body: "Short-form reels, ad videos, YouTube edits and event highlights — cut for the platform, with motion text, colour, sound and subtitles.",
    includes: ["Reels & TikToks", "Ad videos", "YouTube editing", "Motion graphics", "Colour & sound", "Subtitles"],
    href: "/work/video-editing",
    cta: "See video work",
  },
  {
    id: "ads",
    number: "03",
    title: "Meta Ads",
    tagline: "Ad spend that works with purpose.",
    body: "Facebook and Instagram campaigns from strategy to creative to optimisation — the right audience, the right message, and clear reporting on what your budget achieved.",
    includes: ["Campaign strategy", "Audience targeting", "Ad creatives", "Pixel & tracking", "A/B testing", "Performance reports"],
    href: "/work/meta-ads",
    cta: "See our ads",
  },
  {
    id: "web",
    number: "04",
    title: "Web Development",
    tagline: "Fast, modern websites that convert.",
    body: "Business websites, landing pages, online stores and custom web apps — designed, built, launched and looked after by our team.",
    includes: ["Business websites", "Landing pages", "E-commerce", "Web apps", "SEO-ready builds", "Maintenance"],
    href: "/work/websites",
    cta: "See our websites",
  },
];

export const serviceById = (id: ServiceId) => services.find((s) => s.id === id)!;

/* ---------------------------------------------------------------- showreel */

/**
 * Optional showreel shown on the homepage and the video page.
 * Use { type: "youtube", id: "VIDEO_ID" } or { type: "file", src: "/portfolio/videos/showreel.mp4", poster?: "…" }.
 * null hides the section.
 */
export const showreel: VideoSource | null = null;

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

export const socialProjects: SocialProject[] = [
  {
    slug: "sample-restaurant",
    client: "Sample client",
    industry: "Restaurant",
    platforms: ["Facebook", "Instagram"],
    summary: "Placeholder — replace with a page you manage: what you post, how often, and the look you built for them.",
    posts: [],
    url: "",
    results: [],
    isDemo: true,
  },
  {
    slug: "sample-retail",
    client: "Sample client",
    industry: "Retail",
    platforms: ["Instagram", "TikTok"],
    summary: "Placeholder — add post images to /public/portfolio/social and list them in `posts`.",
    posts: [],
    url: "",
    results: [],
    isDemo: true,
  },
];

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

export const videoWorks: VideoWork[] = [
  {
    slug: "sample-reel",
    title: "Product reel",
    client: "Sample client",
    kind: "Reel",
    aspect: "9:16",
    source: null,
    summary: "Placeholder — add a YouTube id or an .mp4 in /public/portfolio/videos.",
    isDemo: true,
  },
  {
    slug: "sample-ad-video",
    title: "Ad video",
    client: "Sample client",
    kind: "Ad video",
    aspect: "9:16",
    source: null,
    summary: "Placeholder ad edit.",
    isDemo: true,
  },
  {
    slug: "sample-youtube",
    title: "YouTube edit",
    client: "Sample client",
    kind: "YouTube",
    aspect: "16:9",
    source: null,
    summary: "Placeholder long-form edit.",
    isDemo: true,
  },
  {
    slug: "sample-event",
    title: "Event highlight",
    client: "Sample client",
    kind: "Event highlight",
    aspect: "16:9",
    source: null,
    summary: "Placeholder highlight video.",
    isDemo: true,
  },
];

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

export const metaAds: MetaAd[] = [
  {
    slug: "sample-launch",
    title: "Launch campaign",
    client: "Sample client",
    objective: "Leads",
    platforms: ["Facebook", "Instagram"],
    aspect: "4:5",
    media: null,
    summary: "Placeholder — replace with a real ad creative, the client name and what the campaign set out to do.",
    results: [],
    isDemo: true,
  },
  {
    slug: "sample-reel-ad",
    title: "Reel ad",
    client: "Sample client",
    objective: "Awareness",
    platforms: ["Instagram", "Reels"],
    aspect: "9:16",
    media: null,
    summary: "Placeholder — drop an .mp4 into /public/portfolio/ads and point `media` at it.",
    results: [],
    isDemo: true,
  },
  {
    slug: "sample-offer-post",
    title: "Seasonal offer",
    client: "Sample client",
    objective: "Traffic",
    platforms: ["Facebook"],
    aspect: "1:1",
    media: null,
    summary: "Placeholder — square image creative for a feed placement.",
    results: [],
    isDemo: true,
  },
  {
    slug: "sample-story",
    title: "Story sequence",
    client: "Sample client",
    objective: "Engagement",
    platforms: ["Instagram", "Stories"],
    aspect: "9:16",
    media: null,
    summary: "Placeholder — vertical story creative.",
    results: [],
    isDemo: true,
  },
];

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

export const websites: WebsiteProject[] = [
  {
    slug: "sigiri-labs",
    name: "SIGIRI LABS",
    client: "SIGIRI LABS (our own site)",
    url: "/",
    image: { src: "/images/1-1600.webp", alt: "The SIGIRI LABS lion gate opening scene" },
    summary: "A cinematic, scroll-driven website: every scene is an image sequence scrubbed by the scroll position.",
    services: ["Design", "Development", "Motion"],
    stack: ["Next.js", "React", "GSAP", "Tailwind CSS"],
    year: 2026,
    isDemo: false,
  },
  {
    slug: "sample-business-site",
    name: "Business website",
    client: "Sample client",
    url: "",
    image: null,
    summary: "Placeholder — replace with a real client project, a screenshot and a link.",
    services: ["Design", "Development"],
    stack: ["Next.js"],
    isDemo: true,
  },
  {
    slug: "sample-landing-page",
    name: "Campaign landing page",
    client: "Sample client",
    url: "",
    image: null,
    summary: "Placeholder — a landing page paired with a Meta ads campaign.",
    services: ["Landing page", "Ads integration"],
    stack: ["HTML", "Tailwind CSS"],
    isDemo: true,
  },
];

/* ---------------------------------------------------------------- testimonials */

/**
 * Real client quotes only, with their permission. The homepage section stays
 * hidden while this list is empty.
 */
export const testimonials: { quote: string; name: string; role: string }[] = [];
