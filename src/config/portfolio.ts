/**
 * Portfolio — the agency side of SIGIRI LABS.
 *
 * Everything shown on /work, /work/meta-ads, /work/websites and /work/recordings
 * comes from this file. Entries marked `isDemo: true` are layout placeholders and are
 * labelled as such on the site. Replace them with real work and set `isDemo: false`
 * (or delete them).
 *
 * Media files go in /public/portfolio/… (see README → "Portfolio"):
 *   public/portfolio/ads/<file>.jpg|.webp|.mp4
 *   public/portfolio/websites/<file>.webp       (a full-width screenshot, ~1600px wide)
 *   public/portfolio/recordings/<file>.mp4      (or use a YouTube video id instead)
 *
 * Honesty rule: only fill `results` with numbers you can show from Ads Manager.
 * Leave it empty otherwise — the card simply won't show a results block.
 */

/* ---------------------------------------------------------------- services */

export const services = [
  {
    id: "social",
    number: "01",
    title: "Social Media & Meta Ads",
    body: "Page management, content creation and paid campaigns on Facebook and Instagram — planned, designed and measured.",
    href: "/work/meta-ads",
    cta: "See our ads",
  },
  {
    id: "web",
    number: "02",
    title: "Web Development",
    body: "Fast, accessible websites and web apps — from business sites and landing pages to custom platforms.",
    href: "/work/websites",
    cta: "See our websites",
  },
  {
    id: "academy",
    number: "03",
    title: "Lectures & Academy",
    body: "Courses and lectures in technology and creative skills, with recordings so students can learn at their own pace.",
    href: "/work/recordings",
    cta: "See recordings",
  },
] as const;

/* ---------------------------------------------------------------- meta ads */

export type AdAspect = "1:1" | "4:5" | "9:16" | "16:9";
export type AdPlatform = "Facebook" | "Instagram" | "Messenger" | "Reels" | "Stories";

export type MetaAd = {
  slug: string;
  title: string;
  client: string;
  /** e.g. "Awareness", "Traffic", "Engagement", "Leads", "Sales" */
  objective: string;
  platforms: AdPlatform[];
  aspect: AdAspect;
  /** Image or video in /public/portfolio/ads. null → branded placeholder. */
  media: { type: "image"; src: string; alt: string } | { type: "video"; src: string; poster?: string; alt: string } | null;
  /** Short description of the idea / what we did. */
  summary: string;
  /** Real figures only (e.g. { label: "Reach", value: "48,200" }). Leave empty if you can't verify. */
  results: { label: string; value: string }[];
  year?: number;
  isDemo: boolean;
};

export const metaAds: MetaAd[] = [
  {
    slug: "sample-course-launch",
    title: "Course launch campaign",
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
    slug: "sample-reel",
    title: "Short-form video reel",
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
    title: "Seasonal offer post",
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
  /** Public URL. Leave empty if the site is offline or private. */
  url: string;
  /** Screenshot in /public/portfolio/websites (16:10 works best). null → placeholder. */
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
    summary:
      "A cinematic, scroll-driven website: every scene is an image sequence scrubbed by the scroll position, with a course explorer, lecturer profiles and an enquiry form.",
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

/* ---------------------------------------------------------------- recordings */

export type Recording = {
  slug: string;
  title: string;
  /** Course or topic, used for filtering. */
  topic: string;
  lecturer: string;
  /** e.g. "1h 12m" */
  duration?: string;
  /** ISO date, e.g. "2026-11-20" */
  date?: string;
  summary: string;
  /**
   * youtube: the video id (the part after v= ). Public or unlisted videos work.
   * file:    an .mp4 in /public/portfolio/recordings.
   * students: recording exists but is only shared with enrolled students — no player is shown.
   * null:    placeholder.
   */
  source:
    | { type: "youtube"; id: string }
    | { type: "file"; src: string; poster?: string }
    | { type: "students" }
    | null;
  isDemo: boolean;
};

export const recordings: Recording[] = [
  {
    slug: "sample-intro-ai",
    title: "Introduction to Artificial Intelligence",
    topic: "Artificial Intelligence",
    lecturer: "To be confirmed",
    summary: "Placeholder — add a YouTube id or an .mp4 file for a real lecture recording.",
    source: null,
    isDemo: true,
  },
  {
    slug: "sample-web-basics",
    title: "Web basics: HTML & CSS",
    topic: "Web Technologies",
    lecturer: "To be confirmed",
    summary: "Placeholder recording.",
    source: null,
    isDemo: true,
  },
  {
    slug: "sample-meta-ads-workshop",
    title: "Workshop: planning a Meta ads campaign",
    topic: "Digital Marketing",
    lecturer: "To be confirmed",
    summary: "Placeholder recording.",
    source: null,
    isDemo: true,
  },
  {
    slug: "sample-students-only",
    title: "Programming fundamentals — session 1",
    topic: "Software Development",
    lecturer: "To be confirmed",
    summary: "Placeholder — example of a recording that is shared only with enrolled students.",
    source: { type: "students" },
    isDemo: true,
  },
];
