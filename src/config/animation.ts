/**
 * Animation timings.
 *
 * `length` is the total height of a scene's scroll track in viewport heights
 * (the sticky stage itself takes 1 vh of it, so scroll distance = length - 1).
 * `overlap` (vh) makes the next scene start while the previous is finishing,
 * so the outro of one and intro of the next play simultaneously — no blank gaps.
 *
 * Phase values are normalized (0–1) positions inside that scene's progress.
 */
export const timings = {
  prologue: {
    length: { desktop: 5.6, mobile: 4.4 },
    /** Lion gate video frames actually used (later frames contain a camera drift). */
    gateFrames: [0, 144] as [number, number],
    gate: { start: 0.0, end: 0.38 },
    /** Extra outward travel of the separately masked halves after the video's own opening. */
    split: { start: 0.26, end: 0.5 },
    rockReveal: { start: 0.08, end: 0.46 },
    rockRotate: { start: 0.44, end: 0.93 },
    copy: { start: 0.5, end: 0.72 },
    /* The next scene overlaps the last 0.7vh of this track (~0.15 of its progress): the outro lives there. */
    outro: { start: 0.855, end: 0.96 },
    /** Where the "02 — Discovery" chapter anchor sits within the track. */
    discoverAnchor: 0.5,
  },
  identity: {
    length: { desktop: 3.8, mobile: 3.2 },
    overlap: 0.7,
    intro: { start: 0.09, end: 0.27 },
    frames: { start: 0.12, end: 0.72 },
    copy: { start: 0.28, end: 0.55 },
    keywords: { start: 0.5, end: 0.68 },
    outro: { start: 0.76, end: 0.9 },
  },
  advantage: {
    length: { desktop: 7.2, mobile: 3.4 },
    overlap: 0.7,
    intro: { start: 0.04, end: 0.14 },
    frames: { start: 0.1, end: 0.32 },
    hotspots: { start: 0.34, end: 0.72 },
    overview: { start: 0.72, end: 0.78 },
    statement: { start: 0.79, end: 0.86 },
    outro: { start: 0.89, end: 0.95 },
  },
  innovation: {
    length: { desktop: 4.0, mobile: 3.2 },
    overlap: 0.7,
    intro: { start: 0.1, end: 0.26 },
    frames: { start: 0.12, end: 0.76 },
    copy: { start: 0.24, end: 0.5 },
    symbols: { start: 0.36, end: 0.74 },
    outro: { start: 0.78, end: 0.9 },
  },
  academy: {
    length: { desktop: 5.2, mobile: 4.0 },
    overlap: 0.7,
    establish: { start: 0.08, end: 0.2 },
    cutToVideo: { start: 0.2, end: 0.27 },
    frames: { start: 0.24, end: 0.6 },
    moveAside: { start: 0.42, end: 0.56 },
    copy: { start: 0.48, end: 0.64 },
    cutToSecond: { start: 0.66, end: 0.72 },
    secondFrames: { start: 0.68, end: 0.96 },
    outro: { start: 0.96, end: 1 },
  },
} as const;

/** Frame-index rounding: always land on an integer frame (no interpolation blur). */
export const frameFor = (p: number, from: number, to: number) =>
  Math.round(from + Math.min(1, Math.max(0, p)) * (to - from));
