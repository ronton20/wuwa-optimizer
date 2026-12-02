import type { ReactNode } from 'react';
import { OrnamentRule } from './OrnamentRule';

/** A heading with the ornament line after it, and an optional control (`right`) at the end.
 *  `page`: the bigger one that heads a page's sections (Your Teams, All Resonators). */
export function SectionTitle({ children, right, page = false }: { children: ReactNode; right?: ReactNode; page?: boolean }) {
  return (
    <div className={page ? 'mb-5 flex items-center gap-4' : 'mb-3 flex items-center gap-3'}>
      {page
        ? <h2 className="font-display text-lg tracking-wider text-ink/90">{children}</h2>
        : <h3 className="font-display text-sm uppercase tracking-[0.18em] text-muted">{children}</h3>}
      <OrnamentRule className="flex-1" />
      {right}
    </div>
  );
}
