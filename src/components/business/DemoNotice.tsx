export function DemoNotice({ children }: { children: React.ReactNode }) {
  return (
    <p className="flex items-start gap-3 border-l-2 border-terracotta bg-ivory px-4 py-3 text-sm text-stone" role="note">
      <span className="mt-0.5 text-[0.6rem] font-bold uppercase tracking-[0.2em] text-terracotta">Demo</span>
      <span>{children}</span>
    </p>
  );
}

export function Monogram({ text, className }: { text: string; className?: string }) {
  return (
    <div
      aria-hidden
      className={`grid place-items-center overflow-hidden bg-ivory font-display text-gold ${className ?? "relative"}`}
    >
      <svg className="absolute inset-0 h-full w-full opacity-40" viewBox="0 0 100 125" preserveAspectRatio="none">
        <path d="M10 125V40a40 40 0 0 1 80 0v85" fill="none" stroke="#161616" strokeWidth=".4" />
        <path d="M20 125V44a30 30 0 0 1 60 0v81" fill="none" stroke="#161616" strokeWidth=".3" />
      </svg>
      <span className="relative text-[clamp(2.5rem,2rem+2vw,4rem)]">{text}</span>
    </div>
  );
}
