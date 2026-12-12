/**
 * "Why choose SIGIRI LABS" hotspots on the Sigiriya Summit sequence.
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
    title: "Expert-Led Learning",
    body: "Learn through structured guidance from experienced educators and professionals.",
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
    title: "Practical Experience",
    body: "Develop applicable skills through practical learning and projects.",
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
    title: "Innovative Technology",
    body: "Explore modern technologies and emerging digital opportunities.",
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
    title: "Industry-Focused Learning",
    body: "Build relevant knowledge for evolving professional environments.",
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
    title: "Continuous Guidance",
    body: "Receive support throughout the learning journey.",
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
    title: "Future-Ready Skills",
    body: "Develop confidence, creativity, and adaptability for tomorrow.",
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
