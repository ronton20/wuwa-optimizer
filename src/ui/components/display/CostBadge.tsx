import type { ReactNode } from 'react';

/** An echo's cost in a small gold-bordered box. Position it with `className`. */
export function CostBadge({ children, className = '' }: { children: ReactNode; className?: string }) {
  return <span className={`rounded border border-gold/40 bg-night-900 px-1 text-[0.625rem] font-semibold leading-tight text-gold ${className}`}>{children}</span>;
}
