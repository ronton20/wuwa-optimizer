import type { ReactNode } from 'react';
import { PlusMinus } from '../display/PlusMinus';
import { IconButton } from './IconButton';

/** − value + : stack counts; with `children` in the middle (e.g. a LevelSlider), skill levels. */
export function Stepper({ value, min = 0, max, onChange, label, fewer = `fewer ${label}`, more = `more ${label}`, children }: {
  value: number; min?: number; max: number; onChange: (v: number) => void; label: string; fewer?: string; more?: string; children?: ReactNode;
}) {
  return (
    <div className="flex shrink-0 items-center gap-2" role="group" aria-label={label}>
      <IconButton size="sm" label={fewer} disabled={value <= min} onClick={() => onChange(value - 1)}><PlusMinus minus /></IconButton>
      {children ?? <span className="tabular w-12 text-center">{value}/{max}</span>}
      <IconButton size="sm" label={more} disabled={value >= max} onClick={() => onChange(value + 1)}><PlusMinus /></IconButton>
    </div>
  );
}
