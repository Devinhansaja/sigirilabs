import { framePath, manifests, type SequenceId, type SequenceManifest, type SequenceSize } from "@/config/assets";

const enum State {
  Idle = 0,
  Loading = 1,
  Ready = 2,
  Error = 3,
}

type Listener = (index: number) => void;

/**
 * Progressive, priority-ordered frame loader for one image sequence.
 *
 * - Frames are requested coarse-to-fine (every Nth frame first) so scrubbing
 *   works almost immediately, then the gaps are filled.
 * - Pending frames are always fetched nearest-to-the-current-frame first.
 * - Each frame is decoded off the main thread (`img.decode()`) before use.
 * - `trim()` releases fine frames for scenes far from the viewport.
 */
export class SequenceLoader {
  readonly manifest: SequenceManifest;
  readonly size: SequenceSize;
  readonly count: number;
  private frames: (HTMLImageElement | null)[];
  private state: Uint8Array;
  private pending = new Set<number>();
  private active = 0;
  private focus = 0;
  private listeners = new Set<Listener>();
  private errors = 0;
  private attempts = 0;
  private maxConcurrent: number;
  private disposed = false;

  constructor(id: SequenceId, size: SequenceSize) {
    this.manifest = manifests[id];
    this.size = size;
    this.count = this.manifest.frameCount;
    this.frames = new Array(this.count).fill(null);
    this.state = new Uint8Array(this.count);
    this.maxConcurrent = size === "mobile" || size === "phone" ? 4 : 6;
  }

  url(i: number) {
    return framePath(this.manifest, this.size, i);
  }

  subscribe(fn: Listener) {
    this.listeners.add(fn);
    return () => this.listeners.delete(fn);
  }

  setFocus(i: number) {
    this.focus = i;
  }

  /** Request a list of frames (no-op for frames already loaded or loading). */
  request(indices: Iterable<number>) {
    for (const i of indices) {
      if (i < 0 || i >= this.count) continue;
      if (this.state[i] === State.Idle) this.pending.add(i);
    }
    this.pump();
  }

  /** Every `step`-th frame of [from, to] (inclusive), plus both ends. */
  requestCoarse(from: number, to: number, step = 8) {
    const list: number[] = [from, to];
    for (let i = from; i <= to; i += step) list.push(i);
    this.request(list);
  }

  /** Every `step`-th frame of [from, to], always including `to`. */
  requestRange(from: number, to: number, step = 1) {
    const list: number[] = [to];
    for (let i = from; i <= to; i += step) list.push(i);
    this.request(list);
  }

  private pump() {
    if (this.disposed) return;
    while (this.active < this.maxConcurrent && this.pending.size) {
      // Nearest-to-focus first: guarantees the frame the user is looking at wins.
      let best = -1;
      let bestD = Infinity;
      for (const i of this.pending) {
        const d = Math.abs(i - this.focus);
        if (d < bestD) {
          bestD = d;
          best = i;
        }
      }
      this.pending.delete(best);
      this.load(best);
    }
  }

  private load(i: number) {
    this.state[i] = State.Loading;
    this.active++;
    this.attempts++;
    const img = new Image();
    img.decoding = "async";
    let settled = false;
    const done = (ok: boolean) => {
      if (settled) return;
      settled = true;
      this.active--;
      if (this.disposed) return;
      if (ok) {
        this.frames[i] = img;
        this.state[i] = State.Ready;
        this.listeners.forEach((fn) => fn(i));
      } else {
        this.state[i] = State.Error;
        this.errors++;
      }
      this.pump();
    };
    img.onerror = () => done(false);
    img.src = this.url(i);
    if (typeof img.decode === "function") {
      img.decode().then(
        () => done(true),
        // decode() can reject for reasons unrelated to the network (e.g. memory pressure) — fall back to onload.
        () => (img.complete && img.naturalWidth ? done(true) : (img.onload = () => done(true))),
      );
    } else {
      img.onload = () => done(true);
    }
  }

  isReady(i: number) {
    return this.state[i] === State.Ready;
  }

  get(i: number) {
    return this.frames[i];
  }

  /** The loaded frame nearest to `i` (searching outward), so a frame is always shown — never a blank. */
  nearest(i: number): { index: number; img: HTMLImageElement } | null {
    if (this.state[i] === State.Ready) return { index: i, img: this.frames[i]! };
    for (let d = 1; d < this.count; d++) {
      const a = i - d;
      const b = i + d;
      if (a >= 0 && this.state[a] === State.Ready) return { index: a, img: this.frames[a]! };
      if (b < this.count && this.state[b] === State.Ready) return { index: b, img: this.frames[b]! };
      if (a < 0 && b >= this.count) break;
    }
    return null;
  }

  /** Fraction of the given frames that are ready. */
  readiness(indices: number[]) {
    if (!indices.length) return 1;
    let n = 0;
    for (const i of indices) if (this.state[i] === State.Ready || this.state[i] === State.Error) n++;
    return n / indices.length;
  }

  /** True when most attempted frames failed — callers should switch to the video fallback. */
  get failing() {
    return this.attempts >= 6 && this.errors / this.attempts > 0.5;
  }

  /** Release decoded frames except every `keepStep`-th, freeing memory for distant scenes. */
  trim(keepStep = 8) {
    for (let i = 0; i < this.count; i++) {
      if (i % keepStep === 0) continue;
      if (this.state[i] === State.Ready) {
        const img = this.frames[i];
        if (img) img.src = "";
        this.frames[i] = null;
        this.state[i] = State.Idle;
      }
      this.pending.delete(i);
    }
  }

  dispose() {
    this.disposed = true;
    this.pending.clear();
    this.frames.forEach((img) => img && (img.src = ""));
    this.frames = [];
    this.listeners.clear();
  }
}

const registry = new Map<string, SequenceLoader>();

export function getLoader(id: SequenceId, size: SequenceSize) {
  const key = `${id}:${size}`;
  let l = registry.get(key);
  if (!l) {
    l = new SequenceLoader(id, size);
    registry.set(key, l);
  }
  return l;
}

/**
 * Pick the rendition for a canvas box: device pixels needed, capped at DPR 2,
 * stepped down on Save-Data or low-memory devices.
 */
/** Phones: small screen. They get lighter renditions, a lower canvas DPR and every other frame. */
export function isPhone() {
  return typeof window !== "undefined" && window.innerWidth < 768;
}

/** Canvas backing-store DPR: 2 on larger screens, 1.5 on phones (≈44% fewer pixels to draw and composite). */
export function canvasDpr() {
  return Math.min(window.devicePixelRatio || 1, isPhone() ? 1.5 : 2);
}

/**
 * Frame step for a rendition. Phones load and draw every 2nd frame: half the
 * downloads and half the decoded-image memory, which is what keeps mobile
 * browsers from evicting and re-decoding frames mid-scroll (the main cause of jank).
 */
export function frameStride(size: SequenceSize) {
  return size === "mobile" || size === "phone" ? 2 : 1;
}

export function chooseSize(boxCssWidth: number): SequenceSize {
  if (typeof window === "undefined") return "desktop";
  if (isPhone()) return "phone";
  const dpr = Math.min(window.devicePixelRatio || 1, 2);
  let px = boxCssWidth * dpr;
  const nav = navigator as Navigator & { connection?: { saveData?: boolean; effectiveType?: string }; deviceMemory?: number };
  if (nav.connection?.saveData || /2g/.test(nav.connection?.effectiveType ?? "")) px *= 0.5;
  if (nav.deviceMemory && nav.deviceMemory <= 4) px *= 0.75;
  // The 1920px frames are ~2x the bytes of 1280px ones; only use them when the
  // canvas is genuinely wider than 1280 * 1.35 device pixels (upscaling below
  // that is not visible on these soft, white-backdrop renders).
  if (px <= 1050) return "mobile";
  if (px <= 1730) return "tablet";
  return "desktop";
}

/** Width of the Lion Gate canvas box, shared by the gate scene and the preloader so both use the same rendition. */
export function gateBoxWidth() {
  if (typeof window === "undefined") return 1920;
  const w = window.innerWidth;
  const h = window.innerHeight;
  return w < 768 ? w * 1.45 : Math.min(w, h * 1.9);
}
