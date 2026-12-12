/** Branded empty frame shown where real media hasn't been added yet. */
export function MediaPlaceholder({ label, className }: { label: string; className?: string }) {
  return (
    <div className={`absolute inset-0 grid place-items-center overflow-hidden bg-ivory ${className ?? ""}`}>
      <svg aria-hidden className="absolute inset-0 h-full w-full opacity-50" viewBox="0 0 100 100" preserveAspectRatio="none">
        <path d="M14 100V42a36 36 0 0 1 72 0v58" fill="none" stroke="#B88C51" strokeWidth="1" vectorEffect="non-scaling-stroke" />
        <path d="M24 100V46a26 26 0 0 1 52 0v54" fill="none" stroke="#B88C51" strokeWidth="1" vectorEffect="non-scaling-stroke" />
      </svg>
      <span className="relative px-6 text-center text-[0.62rem] font-semibold uppercase tracking-[0.24em] text-gold-deep">{label}</span>
    </div>
  );
}

export function DemoBadge() {
  return (
    <span className="absolute left-3 top-3 z-10 bg-white/90 px-2 py-1 text-[0.55rem] font-bold uppercase tracking-[0.2em] text-terracotta">
      Sample
    </span>
  );
}

export function Chip({ active, onClick, children }: { active: boolean; onClick: () => void; children: React.ReactNode }) {
  return (
    <button
      type="button"
      aria-pressed={active}
      onClick={onClick}
      className={`rounded-full border px-4 py-2 text-xs font-semibold uppercase tracking-[0.16em] transition-colors ${
        active ? "border-ink bg-ink text-white" : "border-line bg-white text-stone hover:border-gold hover:text-ink"
      }`}
    >
      {children}
    </button>
  );
}
