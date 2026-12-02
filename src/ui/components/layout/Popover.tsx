import type { ReactNode } from 'react';
import { AnimatePresence, motion } from 'motion/react';

const PANEL = 'absolute right-0 top-11 z-50 rounded-xl border border-white/15 bg-night-900/95 shadow-2xl backdrop-blur-md';

/** The dropdown panel under a header button (Builds, Share, Account). Width and padding via `className`.
 *  `keepMounted`: stays in the page while closed (just hidden), for content that shouldn't be redrawn on every open. */
export function Popover({ open, children, className = '', keepMounted = false, role }: {
  open: boolean; children: ReactNode; className?: string; keepMounted?: boolean; role?: string;
}) {
  if (keepMounted) {
    return (
      <div role={role} aria-hidden={!open}
        className={`${PANEL} transition-[opacity,transform,visibility] duration-150 ${open ? 'visible translate-y-0 opacity-100' : 'pointer-events-none invisible -translate-y-1.5 opacity-0'} ${className}`}>
        {children}
      </div>
    );
  }
  return (
    <AnimatePresence>
      {open && (
        <motion.div role={role} initial={{ opacity: 0, y: -6 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -6 }} transition={{ duration: 0.15 }}
          className={`${PANEL} ${className}`}>
          {children}
        </motion.div>
      )}
    </AnimatePresence>
  );
}
