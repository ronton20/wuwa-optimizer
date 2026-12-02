import { motion } from 'motion/react';

/** A few mutually exclusive options (Resonance Mode, Details / Description, a step's choice). */
export function Segmented({ options, value, onChange, label, size = 'sm' }: {
  options: string[]; value: number; onChange: (i: number) => void; label: string; size?: 'xs' | 'sm';
}) {
  return (
    <div role="radiogroup" aria-label={label} className="inline-flex flex-wrap gap-1 rounded-full border border-white/10 bg-black/30 p-1">
      {options.map((o, i) => (
        <button type="button" key={o} role="radio" aria-checked={i === value} onClick={() => onChange(i)}
          className={`relative rounded-full text-xs transition-colors ${size === 'xs' ? 'px-2.5 py-0.5' : 'px-3 py-1'} ${i === value ? 'text-ink' : 'text-muted hover:text-ink'}`}>
          {i === value && <motion.span layoutId={`seg-${label}`} transition={{ type: 'spring', stiffness: 500, damping: 36 }}
            className="absolute inset-0 rounded-full border border-[var(--accent)] bg-[color-mix(in_oklab,var(--accent)_25%,transparent)]" />}
          <span className="relative">{o}</span>
        </button>
      ))}
    </div>
  );
}
