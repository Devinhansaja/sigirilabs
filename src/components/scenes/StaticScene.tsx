import Image from "next/image";
import type { ReactNode } from "react";

/**
 * Reduced-motion / no-animation alternative for a cinematic scene:
 * a representative still and the same content in a conventional layout.
 */
export function StaticScene({
  id,
  label,
  image,
  imageSide = "right",
  eyebrow,
  title,
  children,
}: {
  id: string;
  label: string;
  image: { src: string; alt: string };
  imageSide?: "left" | "right";
  eyebrow: string;
  title: ReactNode;
  children?: ReactNode;
}) {
  return (
    <section id={id} data-scene-anchor={id} aria-label={label} className="mx-auto max-w-7xl px-6 py-24 lg:py-32">
      <div className="grid items-center gap-12 lg:grid-cols-2">
        <div className={imageSide === "left" ? "lg:order-2" : ""}>
          <p className="eyebrow mb-6">{eyebrow}</p>
          <h2 className="font-display text-[clamp(2.4rem,1.6rem+3vw,4.6rem)]">{title}</h2>
          <span aria-hidden className="mt-8 block h-px w-24 bg-gold" />
          <div className="mt-8">{children}</div>
        </div>
        <div className={imageSide === "left" ? "lg:order-1" : ""}>
          <Image src={image.src} alt={image.alt} width={1600} height={900} className="h-auto w-full" sizes="(min-width: 1024px) 50vw, 100vw" />
        </div>
      </div>
    </section>
  );
}
