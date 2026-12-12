import Image from "next/image";
import type { ReactNode } from "react";
import { BrahmiMark } from "@/components/effects/Brahmi";
import { LoopVideo } from "@/components/effects/LoopVideo";

/** Calm editorial header for internal pages — same identity, prioritising readability. */
export function PageHero({
  eyebrow,
  title,
  intro,
  image,
  loop,
}: {
  eyebrow: string;
  title: ReactNode;
  intro?: ReactNode;
  image?: { src: string; alt: string };
  /** Scene id: plays /video/loop/<id>.mp4 as a silent GIF-like loop instead of the still. */
  loop?: string;
}) {
  return (
    <header className="relative overflow-hidden bg-paper pt-[calc(var(--nav-h)+4rem)] lg:pt-[calc(var(--nav-h)+6rem)]">
      {/* "Sigiri" in Brahmi, carved faintly into the page like a wall inscription */}
      <BrahmiMark className="pointer-events-none absolute -right-[2vw] top-[calc(var(--nav-h)+1rem)] hidden text-[11vw] leading-none opacity-40 lg:block" />
      <div className="relative mx-auto grid max-w-7xl items-center gap-10 px-6 pb-16 lg:grid-cols-[1.1fr_1fr] lg:pb-24">
        <div>
          <p className="eyebrow">{eyebrow}</p>
          <h1 className="mt-5 font-display text-[clamp(2.8rem,1.8rem+4vw,6rem)]">{title}</h1>
          <span aria-hidden className="mt-8 block h-px w-24 bg-gold" />
          {intro && <div className="lede mt-8 max-w-xl">{intro}</div>}
        </div>
        {image && loop && (
          <div className="feather relative aspect-video w-full">
            <LoopVideo src={`/video/loop/${loop}.mp4`} poster={`/sequences/${loop}/poster.webp`} alt={image.alt} priority />
          </div>
        )}
        {image && !loop && (
          <div className="feather relative aspect-video w-full mix-blend-multiply">
            <Image src={image.src} alt={image.alt} fill priority sizes="(min-width:1024px) 45vw, 100vw" className="object-contain" />
          </div>
        )}
      </div>
      <div className="heritage-rule" aria-hidden />
    </header>
  );
}
