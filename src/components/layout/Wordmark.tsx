import Image from "next/image";
import Link from "next/link";
import { brand } from "@/config/brand";

/**
 * The "Sigirilabs." wordmark with a short black-and-red glitch every few
 * seconds (and a faster one on hover). The two glitch layers are the same
 * logo used as a CSS mask over a flat colour, so no extra image is loaded.
 * Disabled for prefers-reduced-motion.
 */
export function Wordmark({ className, priority, glitch = true }: { className?: string; priority?: boolean; glitch?: boolean }) {
  return (
    <Link href="/" aria-label={`${brand.name} — home`} className={`inline-block ${className ?? ""}`}>
      <span className={`relative inline-block h-full ${glitch ? "glitch" : ""}`}>
        <Image src="/brand/wordmark.png" alt={brand.name} width={960} height={233} priority={priority} className="glitch-base h-full w-auto" />
        {glitch && (
          <>
            <span aria-hidden className="glitch-layer glitch-red" />
            <span aria-hidden className="glitch-layer glitch-ink" />
          </>
        )}
      </span>
    </Link>
  );
}
