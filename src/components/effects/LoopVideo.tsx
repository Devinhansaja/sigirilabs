"use client";

import Image from "next/image";
import { useEffect, useRef, useState } from "react";
import { useEngine } from "@/components/engine/AnimationEngine";

/**
 * A silent, seamlessly looping clip used like a GIF (page heroes).
 * - The clip is a forward + reverse "boomerang" (scripts/make-loops.mjs), so the loop has no jump.
 * - It only plays while on screen and the tab is visible, so it never competes with scrolling.
 * - The still image shows first (and stays for prefers-reduced-motion or if the video fails).
 * - The backdrop of the clip is graded to pure white, so it needs no blend mode on the white page.
 */
export function LoopVideo({
  src,
  poster,
  alt,
  sizes = "(min-width:1024px) 45vw, 100vw",
  priority,
}: {
  src: string;
  poster: string;
  alt: string;
  sizes?: string;
  priority?: boolean;
}) {
  const video = useRef<HTMLVideoElement>(null);
  const { reduced, hydrated } = useEngine();
  const motion = hydrated && !reduced;
  const [ready, setReady] = useState(false);

  useEffect(() => {
    const v = video.current;
    if (!motion || !v) return;
    let visible = true;
    const sync = () => {
      if (visible && !document.hidden) v.play().catch(() => {});
      else v.pause();
    };
    const io = new IntersectionObserver(([e]) => {
      visible = e.isIntersecting;
      sync();
    });
    io.observe(v);
    document.addEventListener("visibilitychange", sync);
    return () => {
      io.disconnect();
      document.removeEventListener("visibilitychange", sync);
    };
  }, [motion]);

  return (
    <>
      <Image src={poster} alt={alt} fill priority={priority} sizes={sizes} className="object-contain" />
      {motion && (
        <video
          ref={video}
          src={src}
          muted
          autoPlay
          loop
          playsInline
          preload="auto"
          aria-hidden
          disablePictureInPicture
          onPlaying={() => setReady(true)}
          className={`absolute inset-0 h-full w-full object-contain transition-opacity duration-500 ${ready ? "opacity-100" : "opacity-0"}`}
        />
      )}
    </>
  );
}
