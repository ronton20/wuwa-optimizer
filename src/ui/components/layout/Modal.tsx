import type { CSSProperties, ReactNode } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { useDismiss } from '../../hooks/useDismiss';
import { CloseButton } from '../controls/CloseButton';

/** A centred panel over the page; Escape or a click outside closes it. Without `onClose` it stays until its content
 *  is done (a decision that can't be skipped). `actions` sit in the header before the ×. */
export function Modal({ open, onClose, title, children, wide = false, actions, style }: {
  open: boolean; onClose?: () => void; title: ReactNode; children: ReactNode; wide?: boolean; actions?: ReactNode; style?: CSSProperties;
}) {
  useDismiss(open, onClose);
  return (
    <AnimatePresence>
      {open && (
        <motion.div className="fixed inset-0 z-50 flex items-start justify-center overflow-y-auto bg-night-950/70 p-4 backdrop-blur-sm sm:p-10"
          initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} onMouseDown={(e) => { if (onClose && e.target === e.currentTarget) onClose(); }}>
          <motion.div role="dialog" aria-modal aria-label={typeof title === 'string' ? title : undefined} style={style}
            initial={{ y: 16, scale: 0.98 }} animate={{ y: 0, scale: 1 }} exit={{ y: 16, scale: 0.98 }} transition={{ type: 'spring', stiffness: 500, damping: 38 }}
            className={`glass relative w-full rounded-2xl p-5 sm:p-6 ${wide ? 'max-w-5xl' : 'max-w-xl'}`}>
            <div className="mb-4 flex items-center gap-3">
              <h2 className="min-w-0 flex-1 font-display text-lg tracking-wide">{title}</h2>
              {actions}
              {onClose && <CloseButton onClick={onClose} />}
            </div>
            {children}
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
