/** A drawn + or −: text glyphs sit off-centre in round buttons (font metrics), lines don't. Size = font size. */
export function PlusMinus({ minus = false, className = '' }: { minus?: boolean; className?: string }) {
  return (
    <svg viewBox="0 0 12 12" aria-hidden className={`h-[0.8em] w-[0.8em] ${className}`} stroke="currentColor" strokeWidth={1.6} strokeLinecap="round">
      <path d="M2 6h8" />{!minus && <path d="M6 2v8" />}
    </svg>
  );
}
