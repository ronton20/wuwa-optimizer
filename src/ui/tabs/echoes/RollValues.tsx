import { useMemo } from 'react';
import data from '../../../data/current';
import { computeDamage, rollValues } from '../../../engine';
import { useBuild } from '../../../state/buildStore';
import { STAT_LABEL, ui } from '../../../strings/en';
import { Bar, SectionTitle } from '../../components';
import { fmt } from './echoUi';

/** "+1 roll of X = +Y%" on the strongest hit, best first: which substat to chase next. */
export function RollValues({ characterId }: { characterId: number }) {
  const build = useBuild(characterId);
  const { row, values } = useMemo(() => {
    const hits = computeDamage(build, data, { noBreakdown: true }).hits;
    const sums = new Map<string, number>();
    for (const h of hits) sums.set(h.row.label, (sums.get(h.row.label) ?? 0) + h.avg * h.count);
    const row = [...sums].sort((a, b) => b[1] - a[1])[0]?.[0];
    return { row, values: row ? rollValues(build, data, row) : [] };
  }, [build]);
  if (!row) return null;
  const best = Math.max(...values.map((v) => v.gainPct), 0.0001);
  const shown = values.filter((v) => v.gainPct > 0.005 || v.capped);
  return (
    <div>
      <SectionTitle>{ui.rollTitle}</SectionTitle>
      <p className="mb-2 text-xs text-muted">{ui.rollHint(row.replace(/ DMG$/, ''))}</p>
      <ul className="grid gap-x-6 gap-y-1.5 sm:grid-cols-2">
        {shown.map((v) => (
          <li key={v.stat} className="flex items-center gap-3 text-sm">
            <span className="w-52 shrink-0 truncate" title={STAT_LABEL[v.stat]}>{STAT_LABEL[v.stat].replace('Resonance ', '')} <span className="text-xs text-muted">+{fmt(v.stat, v.roll)}</span></span>
            <Bar value={v.gainPct / best} className="h-1.5 flex-1 rounded-full bg-white/5" />
            <span className="tabular w-16 text-right text-gold-soft">{v.capped ? <span className="text-xs text-muted">{ui.capped}</span> : `+${v.gainPct.toFixed(2)}%`}</span>
          </li>
        ))}
      </ul>
    </div>
  );
}
