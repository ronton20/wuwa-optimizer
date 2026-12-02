import { motion } from 'motion/react';
import { useBuilds } from '../../state/buildStore';
import { ui } from '../../strings/en';
import { Button } from '../components';

/** Banner while a build from a share link is open. */
export function SharedBanner() {
  const { shared, keepShared, discardShared } = useBuilds();
  if (!shared) return null;
  return (
    <motion.div initial={{ opacity: 0, y: -8 }} animate={{ opacity: 1, y: 0 }}
      className="mb-4 flex flex-wrap items-center gap-3 rounded-xl border border-[var(--accent)]/50 bg-[color-mix(in_oklab,var(--accent)_12%,transparent)] px-4 py-3">
      <div className="min-w-0 flex-1">
        <div className="font-display text-sm text-ink">{ui.sharedTitle}</div>
        <div className="text-xs text-muted">{ui.sharedText}</div>
      </div>
      <div className="flex flex-wrap gap-2">
        <Button variant="primary" onClick={() => keepShared('replace')}>{ui.keepReplace}</Button>
        <Button onClick={() => keepShared('copy', ui.sharedTitle)}>{ui.keepCopy}</Button>
        <Button variant="ghost" onClick={discardShared}>{ui.discard}</Button>
      </div>
    </motion.div>
  );
}
