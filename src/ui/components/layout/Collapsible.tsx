import { useState, type ReactNode } from 'react';
import { AnimatePresence, motion } from 'motion/react';

/** A heading that opens and closes its content; `note` sits at the heading's end. */
export function Collapsible({ title, note, open: initial = false, children }: { title: string; note?: string; open?: boolean; children: ReactNode }) {
  const [open, setOpen] = useState(initial);
  return (
    <div className="rounded-lg bg-white/[0.03]">
      <button type="button" onClick={() => setOpen((v) => !v)} aria-expanded={open}
        className="flex w-full items-center gap-2 px-2 py-1.5 text-left text-xs uppercase tracking-wider text-muted hover:text-ink">
        <motion.span animate={{ rotate: open ? 90 : 0 }} transition={{ duration: 0.18 }} className="inline-block">›</motion.span>
        <span className="flex-1">{title}</span>
        {note && <span className="normal-case tracking-normal">{note}</span>}
      </button>
      <AnimatePresence initial={false}>
        {open && (
          <motion.div initial={{ height: 0, opacity: 0 }} animate={{ height: 'auto', opacity: 1 }} exit={{ height: 0, opacity: 0 }} transition={{ duration: 0.2 }} className="overflow-hidden">
            <div className="px-2 pb-2">{children}</div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
