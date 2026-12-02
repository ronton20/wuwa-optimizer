import type { SelectHTMLAttributes } from 'react';

const SIZE = { xs: 'px-1.5 py-0.5 text-xs', sm: 'h-8 px-2 text-xs', md: 'px-2 py-1.5 text-sm' };

/** A plain dropdown for short lists of text (S0–S6, R1–R5, a rotation). With icons, groups or search: IconSelect. */
export function Select({ size = 'md', round = false, className = '', ...rest }: Omit<SelectHTMLAttributes<HTMLSelectElement>, 'size'> & {
  size?: keyof typeof SIZE; round?: boolean;
}) {
  return (
    <select {...rest}
      className={`min-w-0 border border-white/10 bg-night-900 text-ink outline-none transition-colors hover:border-white/30 focus:border-[var(--accent)] disabled:opacity-40 ${round ? 'rounded-full' : 'rounded-lg'} ${SIZE[size]} ${className}`} />
  );
}
