import type { ButtonHTMLAttributes } from 'react';

/** A pill that's on or off: filters, multi-pick lists, picking one Resonator of a team. */
export function Chip({ selected, className = '', role, ...rest }: ButtonHTMLAttributes<HTMLButtonElement> & { selected: boolean }) {
  // as a tab it says so with aria-selected; otherwise it's a pressed / unpressed button
  const state = role === 'tab' ? { 'aria-selected': selected } : { 'aria-pressed': selected };
  return (
    <button type="button" role={role} {...state} {...rest}
      className={`flex items-center gap-1.5 rounded-full border text-xs transition-colors ${selected
        ? 'border-[var(--accent)] bg-[color-mix(in_oklab,var(--accent)_18%,transparent)] text-ink'
        : 'border-white/15 text-muted hover:border-white/40 hover:text-ink'} ${className || 'px-3 py-1'}`} />
  );
}
