import { AnimatePresence, motion } from 'motion/react';
import type { StatKey } from '../../../data/types';
import type { Stats } from '../../../engine';
import { STAT_LABEL, ui } from '../../../strings/en';
import { pct } from '../../lib/format';

const FLAT = new Set<StatKey>(['atk', 'hp', 'def']);
const fmt = (s: StatKey, v: number) => (FLAT.has(s) ? `${Math.round(v)}` : `${+v.toFixed(1)}%`);

/** Final value of the hovered stat and every source that adds to it. */
export function SourcesBox({ family, stats, pinned, onClear }: { family: StatKey | null; stats: Stats; pinned: boolean; onClear: () => void }) {
  const isFlat = family === 'atk' || family === 'hp' || family === 'def';
  const keys: StatKey[] = !family ? [] : isFlat ? [family, `${family}Pct` as StatKey] : [family];
  const rows = stats.contributions.filter((x) => keys.includes(x.stat));
  return (
    <div className="max-h-80 overflow-y-auto overscroll-contain rounded-xl border border-white/10 bg-night-900/75 p-3 backdrop-blur-md scroll-thin">
      <AnimatePresence mode="wait">
        {family && (
          <motion.div key={family} initial={{ opacity: 0, y: 4 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }} transition={{ duration: 0.12 }}>
            <div className="mb-2 flex items-baseline justify-between gap-2">
              <span className="font-display text-sm">{STAT_LABEL[family]}</span>
              <span className="font-display text-2xl text-gold-soft tabular">
                {isFlat ? Math.floor(stats.total[family as 'atk']).toLocaleString() : pct(stats.sheet[family])}
              </span>
            </div>
            <ul className="space-y-0.5 text-xs">
              {isFlat && (
                <li className="flex justify-between gap-2"><span className="text-muted">{ui.baseValue}</span><span className="tabular">{Math.floor(stats.base[family as 'atk']).toLocaleString()}</span></li>
              )}
              {rows.map((x, i) => (
                <li key={i} className="flex justify-between gap-2">
                  <span className="truncate text-muted">{x.source}</span>
                  <span className="tabular">+{fmt(x.stat, x.value)}{isFlat && x.stat !== family ? ` ${family.toUpperCase()}` : ''}</span>
                </li>
              ))}
            </ul>
            {pinned && <button onClick={onClear} className="mt-2 text-[0.6875rem] text-muted hover:text-ink">{ui.unpinStat}</button>}
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
