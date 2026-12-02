/** Row of selectable pips, e.g. weapon rank R1–R5. */
export function Pips({ count, value, onChange, label }: { count: number; value: number; onChange: (v: number) => void; label: string }) {
  // rotated squares are ~1.41× wider than their box: room between them and at the edges
  return (
    <div role="radiogroup" aria-label={label} className="flex gap-4 p-1.5">
      {Array.from({ length: count }, (_, i) => i + 1).map((n) => (
        <button type="button" key={n} role="radio" aria-checked={n === value} onClick={() => onChange(n)}
          className={`h-8 w-8 rotate-45 rounded-[6px] border transition-colors ${n <= value ? 'border-[var(--accent)] bg-[color-mix(in_oklab,var(--accent)_30%,transparent)]' : 'border-white/15 hover:border-white/40'}`}>
          <span className="block -rotate-45 text-xs font-semibold">{n}</span>
        </button>
      ))}
    </div>
  );
}
