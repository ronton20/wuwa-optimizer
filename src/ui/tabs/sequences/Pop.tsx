import { useEffect, useRef, type ReactNode } from 'react';
import { animate } from 'motion/react';

/** Pops its node once when it lights (bigger) or drains (smaller); nothing on the first paint or on hover. */
export function Pop({ lit, delay, children }: { lit: boolean; delay: number; children: ReactNode }) {
  const ref = useRef<HTMLSpanElement>(null);
  const was = useRef(lit);
  useEffect(() => {
    if (was.current === lit || !ref.current) return;
    was.current = lit;
    animate(ref.current, { scale: lit ? [1, 1.28, 1] : [1, 0.86, 1] }, { delay, duration: lit ? 0.42 : 0.32, times: lit ? [0, 0.4, 1] : [0, 0.45, 1], ease: 'easeOut' });
  }, [lit, delay]);
  return <span ref={ref} className="block rounded-full">{children}</span>;
}
