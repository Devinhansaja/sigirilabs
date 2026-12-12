import { LoopVideo } from "@/components/effects/LoopVideo";
import Link from "next/link";
import { stills } from "@/config/assets";

export default function NotFound() {
  return (
    <section className="mx-auto flex min-h-[80svh] max-w-5xl flex-col items-center justify-center px-6 pt-[var(--nav-h)] text-center">
      <div className="feather relative aspect-video w-full max-w-xl">
        <LoopVideo src="/video/loop/lion-gate.mp4" poster="/sequences/lion-gate/poster.webp" alt={stills.lionHalves.alt} sizes="36rem" priority />
      </div>
      <p className="eyebrow mt-6">404 — Path not found</p>
      <h1 className="mt-4 font-display text-[clamp(2.4rem,1.6rem+3vw,4.4rem)]">
        This passage leads <em className="text-maroon">nowhere</em>.
      </h1>
      <p className="lede mt-4 max-w-md">The page you are looking for has moved or never existed. Return to the gate and choose another path.</p>
      <div className="mt-8 flex flex-wrap justify-center gap-3">
        <Link href="/" className="btn btn-primary">
          Return to the Gate
        </Link>
        <Link href="/services" className="btn btn-ghost">
          Our Services
        </Link>
      </div>
    </section>
  );
}
