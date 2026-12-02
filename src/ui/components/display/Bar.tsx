import { motion } from 'motion/react';

/** A horizontal fill bar, 0–1 of its track. Track height / rounding / background via `className`, fill via `color`. */
export function Bar({ value, color = 'var(--accent)', className = 'h-1.5 rounded-full bg-white/5', fillClassName = 'rounded-full', opacity = 1 }: {
  value: number; color?: string; className?: string; fillClassName?: string; opacity?: number;
}) {
  return (
    <span className={`block overflow-hidden ${className}`}>
      <motion.span className={`block h-full ${fillClassName}`} initial={false} animate={{ width: `${Math.min(1, Math.max(0, value)) * 100}%` }}
        transition={{ duration: 0.35 }} style={{ background: color, opacity }} />
    </span>
  );
}
