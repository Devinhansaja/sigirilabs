"use client";

import { forwardRef, type CSSProperties, type ReactNode } from "react";

type Props = {
  id: string;
  label: string;
  /** Track length in viewport heights. */
  length: { desktop: number; mobile: number };
  /** Viewport heights during which this scene runs simultaneously with the previous one. */
  overlap?: number;
  /** Anchors placed at a fraction of the track (used by the scene progress indicator). */
  anchors?: { id: string; at: number }[];
  children: ReactNode;
  className?: string;
  stageClassName?: string;
};

/**
 * A pinned cinematic scene: a tall scroll track with a sticky, viewport-sized
 * stage. Pinning uses CSS `position: sticky` (no scroll hijacking, no layout
 * jumps), while the GSAP ScrollTrigger timeline reads the track's progress.
 *
 * With `overlap`, the track is pulled up under the previous one so their
 * stages are pinned simultaneously for `overlap` viewports, letting the outro
 * of one scene and the intro of the next crossfade without a blank gap.
 */
export const SceneContainer = forwardRef<HTMLElement, Props>(function SceneContainer(
  { id, label, length, overlap = 0, anchors = [], children, className, stageClassName },
  ref,
) {
  const style = {
    "--len-d": length.desktop,
    "--len-m": length.mobile,
    "--overlap": overlap,
  } as CSSProperties;

  return (
    <section
      ref={ref}
      aria-label={label}
      data-scene={id}
      className={`scene scene-track ${overlap ? "scene-overlap" : ""} ${className ?? ""}`}
      style={style}
    >
      {anchors.map((a) => (
        <span
          key={a.id}
          id={a.id}
          data-scene-anchor={a.id}
          aria-hidden
          className="pointer-events-none absolute left-0 h-px w-px"
          style={{ top: `calc(${a.at} * (var(--track-h) - 100vh))` }}
        />
      ))}
      <div className={`scene-stage ${stageClassName ?? ""}`}>{children}</div>
    </section>
  );
});
