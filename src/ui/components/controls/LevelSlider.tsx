/** Level slider 1..max with the value shown. */
export function LevelSlider({ value, max = 10, onChange, label }: { value: number; max?: number; onChange: (v: number) => void; label: string }) {
  return (
    <label className="flex flex-1 items-center gap-3">
      <span className="sr-only">{label}</span>
      <input
        type="range" min={1} max={max} value={value} onChange={(e) => onChange(Number(e.target.value))}
        className="h-1.5 flex-1 cursor-pointer appearance-none rounded-full bg-white/10 accent-[var(--accent)]"
      />
      <span className="tabular w-14 text-right font-display text-lg">Lv.<span className="text-gold">{value}</span></span>
    </label>
  );
}
