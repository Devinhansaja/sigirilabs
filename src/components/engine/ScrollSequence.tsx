"use client";

import { forwardRef, useEffect, useImperativeHandle, useRef, useState } from "react";
import { manifests, type SequenceId, type SequenceSize } from "@/config/assets";
import { canvasDpr, chooseSize, frameStride, getLoader, isPhone, type SequenceLoader } from "@/lib/sequence-loader";

export type ScrollSequenceHandle = {
  /** Normalized progress 0–1 mapped onto [range[0], range[1]]. */
  setProgress: (p: number) => void;
  setFrame: (index: number) => void;
  /** Lion Gate only: extra outward offset of the left/right halves, as a fraction of the canvas width. */
  setSplit: (fraction: number) => void;
  getFrame: () => number;
};

type Props = {
  sequence: SequenceId;
  /** Inclusive frame range driven by progress. Defaults to the whole sequence. */
  range?: [number, number];
  fit?: "contain" | "cover";
  /** Accessible description of what the animation shows. */
  label: string;
  className?: string;
  /** Force a rendition (otherwise chosen from the box width and device). */
  size?: SequenceSize;
  /** Start loading immediately rather than when the scene approaches the viewport. */
  eager?: boolean;
  /** Which still to show before the first frame is drawn. */
  posterAt?: "start" | "end";
  /** Called whenever a different frame index is painted. */
  onFrame?: (index: number) => void;
};

/**
 * Canvas-based, scroll-scrubbed image sequence.
 *
 * The parent (a GSAP ScrollTrigger timeline) calls `setProgress()`; this
 * component maps it to an integer frame, draws it on the next animation frame,
 * and — if that exact frame has not loaded yet — draws the nearest loaded
 * frame instead, then repaints as soon as the exact one arrives. It never shows
 * a blank or stale frame after the target changes.
 *
 * Fallback chain: WebP sequence → seekable MP4 (frame-accurate short GOP) → poster.
 */
export const ScrollSequence = forwardRef<ScrollSequenceHandle, Props>(function ScrollSequence(
  { sequence, range, fit = "contain", label, className, size, eager = false, posterAt = "start", onFrame },
  ref,
) {
  const manifest = manifests[sequence];
  const from = range?.[0] ?? 0;
  const to = range?.[1] ?? manifest.frameCount - 1;

  const wrapRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const loaderRef = useRef<SequenceLoader | null>(null);
  const target = useRef(from);
  const painted = useRef(-1);
  const split = useRef(0);
  const raf = useRef(0);
  const dirty = useRef(true);
  const stride = useRef(1);
  const onFrameRef = useRef(onFrame);
  const [mode, setMode] = useState<"frames" | "video" | "poster">("frames");
  const [hasPainted, setHasPainted] = useState(false);
  const modeRef = useRef(mode);
  modeRef.current = mode;
  onFrameRef.current = onFrame;

  // ── drawing ────────────────────────────────────────────────────────────────
  const draw = () => {
    raf.current = 0;
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    let source: CanvasImageSource | null = null;
    let sw = manifest.width;
    let sh = manifest.height;
    let index = target.current;

    if (modeRef.current === "video") {
      const v = videoRef.current;
      if (!v || v.readyState < 2) return;
      source = v;
      sw = v.videoWidth;
      sh = v.videoHeight;
    } else {
      const loader = loaderRef.current;
      if (!loader) return;
      const hit = loader.nearest(target.current);
      if (!hit) return;
      source = hit.img;
      index = hit.index;
      sw = hit.img.naturalWidth;
      sh = hit.img.naturalHeight;
    }

    const cw = canvas.width;
    const ch = canvas.height;
    const scale = fit === "cover" ? Math.max(cw / sw, ch / sh) : Math.min(cw / sw, ch / sh);
    const dw = sw * scale;
    const dh = sh * scale;
    const dx = (cw - dw) / 2;
    const dy = (ch - dh) / 2;

    ctx.clearRect(0, 0, cw, ch);
    const off = split.current * cw;
    if (off > 0.5) {
      // Two independently-masked halves split exactly through the vertical centre.
      const half = sw / 2;
      ctx.drawImage(source, 0, 0, half, sh, dx - off, dy, dw / 2, dh);
      ctx.drawImage(source, half, 0, half, sh, dx + dw / 2 + off, dy, dw / 2, dh);
    } else {
      ctx.drawImage(source, 0, 0, sw, sh, dx, dy, dw, dh);
    }

    if (index !== painted.current) {
      painted.current = index;
      onFrameRef.current?.(index);
    }
    dirty.current = index !== target.current; // keep repainting until the exact frame is on screen
    if (!hasPaintedRef.current) {
      hasPaintedRef.current = true;
      setHasPainted(true);
    }
  };
  const hasPaintedRef = useRef(false);

  const schedule = () => {
    if (!raf.current) raf.current = requestAnimationFrame(draw);
  };

  const seekVideo = () => {
    const v = videoRef.current;
    if (!v || !v.duration) return;
    const t = Math.min(v.duration - 0.001, (target.current + 0.5) / manifest.frameRate);
    if (Math.abs(v.currentTime - t) > 0.001) v.currentTime = t;
  };

  const goTo = (i: number) => {
    let clamped = Math.max(from, Math.min(to, Math.round(i)));
    // Snap to the frames this rendition actually loads (every 2nd on phones).
    if (stride.current > 1 && clamped !== to) clamped = Math.min(to, from + Math.round((clamped - from) / stride.current) * stride.current);
    if (clamped === target.current && !dirty.current) return;
    target.current = clamped;
    dirty.current = true;
    loaderRef.current?.setFocus(clamped);
    if (modeRef.current === "video") seekVideo();
    else schedule();
  };

  useImperativeHandle(ref, () => ({
    setProgress: (p: number) => goTo(from + Math.min(1, Math.max(0, p)) * (to - from)),
    setFrame: (i: number) => goTo(i),
    setSplit: (f: number) => {
      if (f === split.current) return;
      split.current = f;
      schedule();
    },
    getFrame: () => target.current,
  }));

  // ── canvas sizing (DPR-aware, capped at 2) ─────────────────────────────────
  useEffect(() => {
    const wrap = wrapRef.current;
    const canvas = canvasRef.current;
    if (!wrap || !canvas) return;
    const ro = new ResizeObserver(() => {
      const r = wrap.getBoundingClientRect();
      const dpr = canvasDpr();
      const w = Math.max(1, Math.round(r.width * dpr));
      const h = Math.max(1, Math.round(r.height * dpr));
      if (canvas.width !== w || canvas.height !== h) {
        canvas.width = w;
        canvas.height = h;
        schedule();
      }
    });
    ro.observe(wrap);
    return () => ro.disconnect();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // ── loading: scene-specific, proximity-based ───────────────────────────────
  useEffect(() => {
    const wrap = wrapRef.current;
    if (!wrap) return;
    const chosen = size ?? chooseSize(wrap.getBoundingClientRect().width || window.innerWidth);
    const loader = getLoader(sequence, chosen);
    stride.current = frameStride(chosen);
    loaderRef.current = loader;
    loader.setFocus(target.current);

    const unsub = loader.subscribe((i) => {
      if (loader.failing && modeRef.current === "frames") setMode("video");
      // Repaint if the arrived frame is closer to the target than what is shown.
      if (i === target.current || dirty.current || painted.current === -1) schedule();
    });

    const errorCheck = window.setInterval(() => {
      if (loader.failing && modeRef.current === "frames") setMode("video");
    }, 1500);

    const phone = isPhone();
    const startCoarse = () => loader.requestCoarse(from, to, 4);
    const startFull = () => loader.requestRange(from, to, stride.current);
    if (eager) startCoarse();

    // Near: coarse pass. Close: fill every frame. Both start several screens
    // ahead so, on a real connection, the whole scene is downloaded before it
    // pins and the frames keep up with the scroll instead of trailing it.
    const near = new IntersectionObserver((e) => e[0].isIntersecting && startCoarse(), { rootMargin: phone ? "400% 0px" : "350% 0px" });
    const close = new IntersectionObserver((e) => e[0].isIntersecting && startFull(), { rootMargin: phone ? "250% 0px" : "200% 0px" });
    // Far away (beyond ~4 viewports): release fine frames to reclaim memory.
    const far = new IntersectionObserver(
      (e) => {
        if (!e[0].isIntersecting) loader.trim(8);
      },
      { rootMargin: "500% 0px" },
    );
    near.observe(wrap);
    close.observe(wrap);
    far.observe(wrap);
    schedule();

    return () => {
      unsub();
      near.disconnect();
      close.disconnect();
      far.disconnect();
      window.clearInterval(errorCheck);
      if (raf.current) cancelAnimationFrame(raf.current);
      raf.current = 0;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [sequence, size, from, to, eager]);

  // ── video fallback ─────────────────────────────────────────────────────────
  useEffect(() => {
    if (mode !== "video") return;
    const v = document.createElement("video");
    v.muted = true;
    v.playsInline = true;
    v.preload = "auto";
    v.src = manifest.fallbackVideo;
    videoRef.current = v;
    const onSeeked = () => schedule();
    const onReady = () => seekVideo();
    const onError = () => setMode("poster");
    v.addEventListener("seeked", onSeeked);
    v.addEventListener("loadeddata", onReady);
    v.addEventListener("error", onError);
    v.load();
    return () => {
      v.removeEventListener("seeked", onSeeked);
      v.removeEventListener("loadeddata", onReady);
      v.removeEventListener("error", onError);
      v.removeAttribute("src");
      v.load();
      videoRef.current = null;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [mode]);

  const poster = posterAt === "end" ? manifest.posterEnd : manifest.poster;

  return (
    <div ref={wrapRef} className={`relative ${className ?? ""}`} role="img" aria-label={label}>
      {/* Poster: visible until the first canvas paint, and permanently if every fallback fails. */}
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img
        src={poster}
        alt=""
        aria-hidden
        decoding="async"
        className={`absolute inset-0 h-full w-full ${fit === "cover" ? "object-cover" : "object-contain"} transition-opacity duration-300 ${
          hasPainted && mode !== "poster" ? "opacity-0" : "opacity-100"
        }`}
      />
      <canvas ref={canvasRef} className={`absolute inset-0 h-full w-full ${mode === "poster" ? "hidden" : ""}`} />
    </div>
  );
});
