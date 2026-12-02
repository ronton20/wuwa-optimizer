import { motion } from 'motion/react';

/** A row of tabs with an accent line under (or, `bar="top"`, over) the current one. */
export function Tabs<K extends string | number>({ tabs, value, onChange, label, layoutId, bar = 'bottom', className = '', itemClassName = 'px-4 py-2.5 text-sm tracking-wider' }: {
  tabs: { key: K; label: string }[]; value: K; onChange: (k: K) => void; label: string; layoutId: string;
  bar?: 'top' | 'bottom'; className?: string; itemClassName?: string;
}) {
  return (
    <div role="tablist" aria-label={label} className={`flex gap-1 ${className}`}>
      {tabs.map((t) => (
        <button type="button" key={t.key} role="tab" aria-selected={value === t.key} onClick={() => onChange(t.key)}
          className={`relative shrink-0 whitespace-nowrap font-display transition-colors ${value === t.key ? 'text-ink' : 'text-muted hover:text-ink'} ${itemClassName}`}>
          {t.label}
          {value === t.key && <motion.span layoutId={layoutId} className={`absolute inset-x-3 h-0.5 bg-[var(--accent)] ${bar === 'top' ? 'top-0' : 'bottom-0'}`} />}
        </button>
      ))}
    </div>
  );
}
