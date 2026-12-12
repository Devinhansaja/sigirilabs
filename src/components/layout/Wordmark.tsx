import Image from "next/image";
import Link from "next/link";
import { brand } from "@/config/brand";

export function Wordmark({ className, priority }: { className?: string; priority?: boolean }) {
  return (
    <Link href="/" aria-label={`${brand.name} — home`} className={`inline-block ${className ?? ""}`}>
      <Image src="/brand/wordmark.png" alt={brand.name} width={960} height={233} priority={priority} className="h-full w-auto" />
    </Link>
  );
}
