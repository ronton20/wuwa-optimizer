import { useEffect, useRef } from 'react';
import { animate } from 'motion/react';
import './AnimatedNumber.css';

/** Number that tweens to its new value; changed values flash gold briefly. */
export function AnimatedNumber({ value, format = (n) => Math.floor(n).toLocaleString(), className = '' }: { value: number; format?: (n: number) => string; className?: string }) {
  const ref = useRef<HTMLSpanElement>(null);
  const prev = useRef(value);
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const from = prev.current;
    prev.current = value;
    if (from === value) { el.textContent = format(value); return; }
    el.classList.remove('flash');
    void el.offsetWidth; // restart the flash animation
    el.classList.add('flash');
    const controls = animate(from, value, { duration: 0.35, ease: 'easeOut', onUpdate: (v) => { el.textContent = format(v); } });
    return () => controls.stop();
  }, [value, format]);
  return <span ref={ref} className={`tabular ${className}`}>{format(value)}</span>;
}
