import { motion } from 'motion/react';
import data from '../../../data/current';
import { computeDamage } from '../../../engine';
import type { SkillKind } from '../../../data/types';
import type { Build } from '../../../engine/types';
import { ui } from '../../../strings/en';
import { enemyOf } from '../../lib/enemy';
import { ELEMENT_COLOR, GROUP_COLOR } from '../../lib/theme';

const SOURCE_ORDER = ['base', 'weapon', 'echo', 'sequence', 'self', 'team', 'enemy'];
const fmt = (n: number) => Math.floor(n).toLocaleString();

/** One skill line's damage with this build: average / crit / non-crit, where it comes from, and each hit. */
export function LineDamage({ build, kind, row }: { build: Build; kind: SkillKind; row: string }) {
  const hits = computeDamage(build, data, { only: { skillKind: kind, row } }).hits;
  if (!hits.length) return null;
  const sum = (f: (h: (typeof hits)[number]) => number) => hits.reduce((a, h) => a + f(h) * h.count, 0);
  const sources: Record<string, number> = {};
  for (const h of hits) for (const s of h.segments) sources[s.group] = (sources[s.group] ?? 0) + s.value * h.count;
  const total = Object.values(sources).reduce((a, v) => a + v, 0) || 1;
  const groups = SOURCE_ORDER.filter((g) => sources[g] > 0);

  return (
    <motion.div initial={{ height: 0, opacity: 0 }} animate={{ height: 'auto', opacity: 1 }} exit={{ height: 0, opacity: 0 }} transition={{ duration: 0.22, ease: [0.2, 0.7, 0.2, 1] }} className="overflow-hidden">
      <div className="my-2 grid min-w-0 grid-cols-2 gap-x-4 gap-y-3 rounded-lg bg-black/30 p-3 text-xs">
        <div className="col-span-2 flex flex-wrap items-baseline gap-x-4 gap-y-0.5">
          <div className="font-display text-xl text-gold-soft tabular">{fmt(sum((h) => h.avg))}</div>
          <div className="text-muted">{ui.average}</div>
          <div className="tabular"><span className="text-muted">{ui.crit} </span>{fmt(sum((h) => h.crit))}</div>
          <div className="tabular"><span className="text-muted">{ui.nonCrit} </span>{fmt(sum((h) => h.nonCrit))}</div>
          <div className="text-muted">{ui.enemy(enemyOf(build).level)}</div>
        </div>
        <div className="min-w-0">
          <div className="mb-1 uppercase tracking-widest text-muted">{ui.sources}</div>
          <div className="mb-2 flex h-1.5 overflow-hidden rounded-full bg-white/5" aria-hidden>
            {groups.map((g) => <span key={g} style={{ width: `${(sources[g] / total) * 100}%`, background: GROUP_COLOR[g] }} className="h-full" />)}
          </div>
          <ul className="space-y-0.5">
            {groups.map((g) => (
              <li key={g} className="flex items-center gap-2">
                <span className="h-2 w-2 rounded-sm" style={{ background: GROUP_COLOR[g] }} />
                <span className="flex-1">{ui.group[g]}</span>
                <span className="tabular text-muted">{((sources[g] / total) * 100).toFixed(1)}%</span>
              </li>
            ))}
          </ul>
        </div>
        <div className="min-w-0">
          <div className="mb-1 uppercase tracking-widest text-muted">{ui.hits}</div>
          <ul className="space-y-0.5">
            {hits.map((h, i) => {
              const pct = h.term.pct[h.level - 1];
              return (
                <li key={i} className="flex items-center gap-2">
                  <span className="h-1.5 w-1.5 rounded-full" style={{ background: ELEMENT_COLOR[h.term.element] }} />
                  <span className="tabular flex-1 text-muted">{pct.toFixed(2)}%{h.count > 1 && <> × {h.count}</>}</span>
                  <span className="tabular">{fmt(h.avg)}{h.count > 1 && <span className="text-muted"> × {h.count}</span>}</span>
                </li>
              );
            })}
          </ul>
        </div>
      </div>
    </motion.div>
  );
}
