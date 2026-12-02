import type { ReactNode } from 'react';
import { motion } from 'motion/react';

/** Pill toggle switch. With `children` it's a row: the switch and its visible label, the whole row clickable. */
export function Toggle({ on, onChange, label, children, title, className = '' }: {
  on: boolean; onChange: (v: boolean) => void; label: string; children?: ReactNode; title?: string; className?: string;
}) {
  const sw = (
    <button type="button" role="switch" aria-checked={on} aria-label={label} onClick={() => onChange(!on)}
      className={`relative h-6 w-11 shrink-0 rounded-full border transition-colors ${on ? 'border-[var(--accent)] bg-[color-mix(in_oklab,var(--accent)_35%,transparent)]' : 'border-white/20 bg-white/5'}`}>
      {/* animate only the slide itself: `layout` would also animate the knob when the whole row moves (e.g. a card above expands) */}
      <motion.span initial={false} animate={{ x: on ? '1.25rem' : '0rem' }} transition={{ type: 'spring', stiffness: 500, damping: 32 }}
        className={`absolute top-0.5 left-0.5 h-4.5 w-4.5 rounded-full transition-colors ${on ? 'bg-[var(--accent)]' : 'bg-white/60'}`} />
    </button>
  );
  if (children == null) return sw;
  return <label title={title} className={`flex items-center gap-2 ${className}`}>{sw}{children}</label>;
}
