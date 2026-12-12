# SIGIRI LABS — cinematic website

SIGIRI LABS is a digital studio: social media handling, video editing, Meta ads and web development. The site uses an ancient monochrome theme (black on white, with a small fresco-red accent).

A scroll-driven, scrubbed website (scrolling down plays a scene forward; scrolling up plays it backward) for SIGIRI LABS. It is built with Next.js 16 (App Router), React 19, TypeScript, Tailwind v4, GSAP + ScrollTrigger, Lenis, canvas-rendered WebP image sequences, Framer Motion for secondary UI, and a small React Three Fiber particle layer.

---

## 1. Install

Requirements: **Node 20+**, **npm**, and **FFmpeg** on `PATH` (FFmpeg is only needed to regenerate the assets).

```bash
cd sigiri-labs
npm install
```

## 2. Asset preparation

The source clips live in `assets/` and are never modified:

```
assets/videos/  lion-gate, sigiriya-rotation, frescoes, summit,
                classroom-01, classroom-02, royal-innovator, support-character (.mp4)
assets/images/  1, 2, 3, 4, 5, 6, 7, 8 (.jpg.webp)
assets/brand/   logo files
```

Generate everything the site serves:

```bash
npm run assets                      # all scenes, all sizes (skips existing output)
npm run assets -- --force           # rebuild everything
npm run assets -- lion-gate summit  # only some scenes
npm run assets -- --sizes=mobile    # only one size
```

The script writes:

| Output | Purpose |
|---|---|
| `public/sequences/<scene>/{desktop,tablet,mobile}/frame_0001.webp …` | Scroll-scrubbed frames at 1920 / 1280 / 960 px wide |
| `public/sequences/<scene>/manifest.json` | Frame count, sizes and dimensions for each sequence |
| `public/sequences/<scene>/poster.webp`, `poster-end.webp` | Static first and last frames (reduced motion, loading, errors) |
| `public/video/<scene>.mp4` | 1280 px MP4 with a keyframe every 6 frames; seek-based fallback if frames fail to load |
| `public/images/<n>-1600.webp`, `-800.webp` | Still images |
| `public/og-image.jpg` | 1200×630 social preview |
| `src/config/asset-manifest.generated.json` | The manifest the app imports |

Each scene gets a highlight-only `curves` grade that lifts the grey studio backdrop to pure white. The scene stages use `mix-blend-mode: multiply`, so these white backgrounds disappear into the page. If you replace a clip, re-run the script and check the edges. Adjust the curve for that scene in `scripts/prepare-assets.mjs` if needed.

Total output is about **300 MB** of frames plus **20 MB** of video. Visitors only download the size tier that fits their screen, and frames are loaded on demand near the current scroll position.

## 3. Development

```bash
npm run dev        # http://localhost:3000
npm run lint       # ESLint
npm run typecheck  # tsc --noEmit
```

## 4. Build

```bash
npm run build
npm start
```

All pages are statically generated. Only `/api/inquiry` is dynamic.

## 5. Deployment

Any Node host that runs Next.js works (Vercel, Netlify, a Node server, or a container). Commit or upload `public/sequences` and `public/video`, or generate them in CI with `npm run assets`.

Environment variables:

| Variable | Required | Meaning |
|---|---|---|
| `NEXT_PUBLIC_SITE_URL` | yes, in production | Canonical URL used in metadata, the sitemap and the OG image |
| `NEXT_PUBLIC_WHATSAPP_NUMBER` | optional | International format without `+` (e.g. `94XXXXXXXXX`). Leave it empty and every WhatsApp button stays hidden |
| `INQUIRY_WEBHOOK_URL` | optional | The contact form POSTs validated JSON here (Formspree, Make, Zapier, your CRM, …) |
| `INQUIRY_WEBHOOK_SECRET` | optional | Sent as the `x-webhook-secret` header |

When `INQUIRY_WEBHOOK_URL` is not set, the form **does not pretend to succeed**. It tells the visitor that online enquiries are not connected yet.

`next.config.ts` serves `/sequences`, `/video`, `/images` and `/brand` with `Cache-Control: public, max-age=31536000, immutable`. If you change a frame, rename its folder or purge the CDN.

## 6. Admin panel (`/admin`)

A password-protected admin at `/admin` edits the portfolio (social media, video editing, Meta ads, websites, testimonials, showreel), the four services, and shows the contact-form inbox.

**How saving works.** The content lives in `src/content/portfolio.json` and `src/content/services.json`. On the live site every "Publish changes" is a **commit to GitHub** through the GitHub API, and uploads are committed to `public/portfolio/…`. The host (Vercel, Netlify…) redeploys on that commit, so changes are live a minute or two later. On localhost (no `GITHUB_TOKEN`) the admin writes the files on disk instead.

**Inquiries are private.** The website repo is public, so contact-form messages are never stored there. Create a separate **private** repo (e.g. `sigirilabs-inbox`) and point `INQUIRIES_REPO` at it; the admin checks that GitHub reports it as private before storing anything. Locally, messages go to `./.inbox` (git-ignored).

Set these on the host:

| Variable | Meaning |
|---|---|
| `ADMIN_PASSWORD` | The admin password. Long and random. |
| `ADMIN_SESSION_SECRET` | 32+ random characters used to sign the login cookie (8 hours). Changing it signs everyone out. |
| `GITHUB_TOKEN` | Fine-grained personal access token with **Contents: Read and write** on the website repo and the inbox repo only. |
| `GITHUB_REPO` | `owner/name` of this website repo. |
| `GITHUB_BRANCH` | Branch the site deploys from (default `main`). |
| `INQUIRIES_REPO` | `owner/name` of the **private** inbox repo. |

Limits: uploads are WebP, JPG, PNG or MP4 up to 4 MB (serverless request limit). Put longer videos on YouTube and paste the link. Login is throttled to 5 attempts per 10 minutes per IP.

## 7. Editing content

| File | What it controls |
|---|---|
| `src/config/brand.ts` | Name, taglines, navigation |
| `src/config/contact.ts` | Email, phone, address, socials, WhatsApp, enquiry interests (all empty until confirmed) |
| `src/config/portfolio.ts` | The 4 services, showreel, portfolio items and testimonials (see below) |
| `src/config/hotspots.ts` | The 6 summit hotspots: copy plus their positions at key frames |
| `src/config/animation.ts` | Scroll length of each scene and its phase timings (0–1 of the scene's scroll) |
| `src/config/scenes.ts` | Chapter labels in the side progress indicator |
| `src/app/privacy`, `src/app/terms` | Placeholder legal pages. Replace them with reviewed text |

### Portfolio (`src/content/*.json`, or the admin)

The homepage Services and Work sections, `/services` and the `/work` pages (Social Media, Video Editing, Meta Ads, Websites) read everything from this one file:

- **Meta ads:** put the creative in `public/portfolio/ads/` and set `media` to `{ type: "image", src: "/portfolio/ads/file.webp", alt: "…" }` or `{ type: "video", src: "/portfolio/ads/file.mp4", alt: "…" }`. Set `aspect` to `1:1`, `4:5`, `9:16` or `16:9`. Only fill `results` with figures you can show from Ads Manager.
- **Websites:** put a screenshot (16:10, about 1600 px wide) in `public/portfolio/websites/` and fill in `url`, `services` and `stack`.
- **Social media:** put post images in `public/portfolio/social/` and list them in `posts` (up to 6 show).
- **Video editing:** use `{ type: "youtube", id: "VIDEO_ID" }` (the player loads only after a click, from youtube-nocookie.com) or `{ type: "file", src: "/portfolio/videos/file.mp4" }`. Set `showreel` the same way to show a showreel on the homepage.
- **Testimonials:** add real client quotes (with permission) to `testimonials`. The section stays hidden while the list is empty.

Set `isDemo: false` on an item once it is real; that removes its "Sample" badge.

## 8. Architecture notes

- **Scenes** (`src/components/scenes/`): Lion Gate → Sigiriya rock (one shared track), Fresco, Summit hotspots (Why us), Royal Innovator (Web development), then Services, Work and Contact.
- **Pinning** uses CSS `position: sticky` stages inside tall tracks, not ScrollTrigger pin-spacers. Consecutive scenes overlap by `0.7 × 100vh`, so one scene fades out while the next fades in. Each scene's timeline is normalized to 0–1 and scrubbed by ScrollTrigger (`scrub: true`), so everything reverses on scroll-up.
- **`ScrollSequence`** draws frames to a canvas (DPR capped at 2). It loads frames coarse-to-fine around the current frame, draws the nearest loaded frame while others arrive, frees memory when off-screen, and falls back to MP4 seeking and then to a poster.
- **Mobile**: separate layouts and timings through `gsap.matchMedia`, the 960px frame tier, every 2nd frame, canvas DPR 1.5, a short scrub catch-up (0.35s) for smoother touch scrolling, no backdrop blur and no particle layer.
- **Reduced motion** (`prefers-reduced-motion`): Lenis is off and every scene renders a static poster layout with all of its content.

## 9. Honest limitations

- The clips are **AI-generated video**. There is some camera drift and inconsistency:
  - Lion Gate frames 145–191 are unused because the camera drifts.
  - The classroom clips are no longer used on the site (the academy was removed); their generated frames are still in `public/sequences` and can be deleted.
- **No real 3D geometry.** The rock "rotation", king and fresco are pre-rendered video frames. The only real-time WebGL is the gold-dust particle field in the Summit scene (desktop only).
- Portfolio items, contact details and testimonials are **placeholders or empty** until you add real ones. Nothing on the site claims otherwise.
- The reduced-motion layout was built and type-checked but has not been reviewed visually in a browser that emulates the setting. Check it once with your OS "reduce motion" option turned on.
