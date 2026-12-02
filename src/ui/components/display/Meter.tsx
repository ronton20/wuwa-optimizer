import { Bar } from './Bar';

/** A labelled resource gauge: "Concerto 40/100" over a thin bar. */
export function Meter({ label, value, max, tint }: { label: string; value: number; max: number; tint?: string }) {
  return (
    <div className="text-[0.625rem] text-muted" title={`${label} ${Math.floor(value)} / ${max}`}>
      <div className="flex justify-between"><span>{label}</span><span className="tabular text-ink">{Math.floor(value)}/{max}</span></div>
      <Bar value={value / max} color={tint} className="mt-0.5 h-1 rounded-full bg-white/10" />
    </div>
  );
}
