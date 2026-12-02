import type { ReactNode } from 'react';

/** The small uppercase caption over a value or a group of controls ("Main echo", "Timed buffs up"). */
export function Label({ children, className = '', title }: { children: ReactNode; className?: string; title?: string }) {
  return <div title={title} className={`text-xs uppercase tracking-wider text-muted ${className}`}>{children}</div>;
}
