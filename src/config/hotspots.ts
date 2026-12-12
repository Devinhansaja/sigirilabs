/**
 * "Why SIGIRI LABS" hotspots on the Sigiriya Summit sequence.
 *
 * Positions are NORMALIZED to the video frame (0–1 of width/height) and keyed by
 * frame index, then linearly interpolated for the frame currently on screen.
 * They were measured on the supplied summit render; the video is a flat
 * pre-rendered sequence, so these are 2D anchors — not 3D surface picking.
 *
 * Copy is proposed marketing text — edit freely. No measurable claims.
 */
export type Hotspot = {
  id: string;
  number: string;
  title: string;
  body: string;
  /** Short name of the summit area the marker sits on (used for accessible labels). */
  area: string;
  keyframes: { frame: number; x: number; y: number }[];
  /** Which side the floating label opens toward on desktop. */
  side: "left" | "right";
};

export const hotspots: Hotspot[] = [
  {
    id: "expert-led",
    number: "01",
    title: "Strategy First",
    body: "Every post, video and ad starts from a plan built around your goals and your audience.",
    area: "Royal palace terraces",
    side: "left",
    keyframes: [
      { frame: 120, x: 0.23, y: 0.45 },
      { frame: 191, x: 0.27, y: 0.49 },
    ],
  },
  {
    id: "practical",
    number: "02",
    title: "In-House Creative",
    body: "Design, copy and video editing done by one team, so everything looks and sounds like your brand.",
    area: "Summit stairway",
    side: "left",
    keyframes: [
      { frame: 120, x: 0.46, y: 0.59 },
      { frame: 191, x: 0.455, y: 0.58 },
    ],
  },
  {
    id: "innovative-technology",
    number: "03",
    title: "Performance-Focused Ads",
    body: "Meta campaigns set up with proper tracking and optimised on real results — not guesswork.",
    area: "Upper courtyards",
    side: "right",
    keyframes: [
      { frame: 120, x: 0.48, y: 0.24 },
      { frame: 191, x: 0.47, y: 0.25 },
    ],
  },
  {
    id: "industry-focused",
    number: "04",
    title: "Fast, Modern Websites",
    body: "Websites built to load quickly, look great on mobile and turn visitors into enquiries.",
    area: "Rock-cut cistern",
    side: "right",
    keyframes: [
      { frame: 120, x: 0.61, y: 0.42 },
      { frame: 191, x: 0.6, y: 0.4 },
    ],
  },
  {
    id: "continuous-guidance",
    number: "05",
    title: "One Team, Every Channel",
    body: "Social, video, ads and web under one roof — one contact, one plan, no hand-offs.",
    area: "Lower garden terrace",
    side: "right",
    keyframes: [
      { frame: 120, x: 0.66, y: 0.68 },
      { frame: 191, x: 0.67, y: 0.66 },
    ],
  },
  {
    id: "future-ready",
    number: "06",
    title: "Clear Reporting",
    body: "Simple monthly reports that show what we did, what worked and what we'll do next.",
    area: "Eastern gardens",
    side: "right",
    keyframes: [
      { frame: 120, x: 0.77, y: 0.58 },
      { frame: 191, x: 0.75, y: 0.52 },
    ],
  },
];

export function hotspotPosition(h: Hotspot, frame: number) {
  const k = h.keyframes;
  if (frame <= k[0].frame) return { x: k[0].x, y: k[0].y };
  for (let i = 1; i < k.length; i++) {
    if (frame <= k[i].frame) {
      const t = (frame - k[i - 1].frame) / (k[i].frame - k[i - 1].frame);
      return { x: k[i - 1].x + (k[i].x - k[i - 1].x) * t, y: k[i - 1].y + (k[i].y - k[i - 1].y) * t };
    }
  }
  const last = k[k.length - 1];
  return { x: last.x, y: last.y };
}
