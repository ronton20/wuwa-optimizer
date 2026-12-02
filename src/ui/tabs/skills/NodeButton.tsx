import { AnimatePresence, motion } from 'motion/react';

/** A round stat node or inherent skill in the tree: lit when on, accent ring when selected. */
export function NodeButton({ label, icon, on, selected, onClick, inherent }: { label: string; icon: string; on: boolean; selected: boolean; onClick: () => void; inherent?: boolean }) {
  const look = selected
    ? (on ? 'border-[var(--accent)] bg-[var(--accent)] shadow-[0_0_16px_var(--accent)]' : 'border-[var(--accent)] bg-[#2a3142]')
    : (on ? 'border-white bg-white shadow-[0_0_10px_rgba(255,255,255,0.35)] hover:shadow-[0_0_16px_rgba(255,255,255,0.6)]' : 'border-white/15 bg-[#2a3142] hover:border-white/40');
  return (
    <motion.button onClick={onClick} title={`${label} (${on ? 'on' : 'off'})`} aria-label={label} aria-pressed={on}
      whileHover={{ scale: 1.12 }} whileTap={{ scale: 0.9 }} transition={{ type: 'spring', stiffness: 420, damping: 20 }}
      className={`relative flex items-center justify-center rounded-full border-2 transition-[background-color,border-color,box-shadow] duration-300 ${inherent ? 'h-11 w-11 sm:h-12 sm:w-12' : 'h-9 w-9 sm:h-10 sm:w-10'} ${look}`}>
      {/* burst when switched on */}
      <AnimatePresence>
        {on && (
          <motion.span key="burst" aria-hidden initial={{ scale: 1, opacity: 0.7 }} animate={{ scale: 1.9, opacity: 0 }} exit={{ opacity: 0 }}
            transition={{ duration: 0.5, ease: 'easeOut' }} className="pointer-events-none absolute inset-0 rounded-full border-2 border-white" />
        )}
      </AnimatePresence>
      <motion.span key={String(on)} initial={{ scale: 0.55, opacity: 0.4 }} animate={{ scale: 1, opacity: 1 }} transition={{ type: 'spring', stiffness: 500, damping: 18 }}
        className="flex h-3/4 w-3/4 items-center justify-center">
        {icon
          ? <img src={icon} alt="" className={`h-full w-full object-contain transition duration-300 ${on ? (selected ? '' : 'brightness-0 opacity-80') : 'opacity-35'}`} />
          : <span className={`text-xs ${on ? (selected ? 'text-white' : 'text-night-900') : 'text-muted'}`}>◆</span>}
      </motion.span>
    </motion.button>
  );
}
