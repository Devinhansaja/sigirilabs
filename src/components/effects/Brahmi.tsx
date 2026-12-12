/**
 * "Sigiri" written in Brahmi — the script family of the early Sigiriya
 * inscriptions: 𑀲𑀺 (si) 𑀕𑀺 (gi) 𑀭𑀺 (ri).
 * Decorative only (hidden from assistive tech), styled as letters carved in stone.
 */
export const BRAHMI_SIGIRI = "\u{11032}\u{1103A}\u{11015}\u{1103A}\u{11030}\u{1103A}";

export function BrahmiMark({ className, repeat = 1 }: { className?: string; repeat?: number }) {
  const text = Array.from({ length: repeat }, () => BRAHMI_SIGIRI).join("  ·  ");
  return (
    <span aria-hidden lang="sa-Brah" className={`brahmi select-none ${className ?? ""}`}>
      {text}
    </span>
  );
}
