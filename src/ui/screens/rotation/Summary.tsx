import { useContext } from 'react';
import type { Rotation, SimResult } from '../../../engine/rotation/sim';
import { DEFAULT_TIMES, FROZEN_LIBERATION_TIME } from '../../../engine/rotation/timing';
import { ui } from '../../../strings/en';
import { AnimatedNumber, Label, Toggle } from '../../components';
import { char, ColorCtx, fmt, secs } from './rotationUi';

/** DPS, damage and time, each Resonator's share, and the rotation's start settings. */
export function Summary({ result, members, rot, onSave }: { result: SimResult; members: number[]; rot: Rotation; onSave: (p: Partial<Rotation>) => void }) {
  const color = useContext(ColorCtx);
  const warnings = result.moves.filter((m) => m.warn.length).length;
  const negative = result.moves.flatMap((m) => m.hits).filter((h) => h.status).reduce((a, h) => a + h.value, 0);
  return (
    <div className="glass grid gap-4 rounded-2xl p-5 lg:grid-cols-[auto_1fr_auto] lg:items-center">
      <div className="flex gap-8">
        <div>
          <Label>DPS</Label>
          <AnimatedNumber value={result.dps} className="font-display text-4xl text-gold-soft tabular" />
        </div>
        <div className="space-y-1 text-sm">
          <div><span className="text-muted">Damage </span><span className="tabular">{fmt(result.total)}</span></div>
          <div><span className="text-muted">Time </span><span className="tabular">{secs(result.time)}</span></div>
          {negative > 0 && <div className="text-xs text-muted" title={ui.negativeHint}>{ui.negativeIncl} ~<span className="tabular">{fmt(negative)}</span> {ui.estimate}</div>}
          {warnings > 0 && <div className="text-xs text-fusion">{warnings} move{warnings > 1 ? 's' : ''} with a warning</div>}
        </div>
      </div>
      <div>
        <div className="flex h-2.5 overflow-hidden rounded-full bg-white/5">
          {members.map((m) => <div key={m} style={{ width: `${result.total ? ((result.byChar[m] ?? 0) / result.total) * 100 : 0}%`, background: color(m) }} className="transition-all" />)}
        </div>
        <div className="mt-2 flex flex-wrap gap-x-4 gap-y-1 text-xs text-muted">
          {members.map((m) => (
            <span key={m}><span className="mr-1 inline-block h-2 w-2 rounded-full" style={{ background: color(m) }} />{char(m).name} <span className="tabular text-ink">{result.total ? Math.round(((result.byChar[m] ?? 0) / result.total) * 100) : 0}%</span></span>
          ))}
        </div>
      </div>
      <div className="space-y-1.5 text-xs text-muted">
        <Toggle on={!!rot.freezeLiberation} onChange={(v) => onSave({ freezeLiberation: v })} label={ui.clockStop} title={ui.clockStopHint(FROZEN_LIBERATION_TIME, DEFAULT_TIMES.liberation)}>{ui.clockStop}</Toggle>
        <Toggle on={!!rot.fullConcerto} onChange={(v) => onSave({ fullConcerto: v })} label="Start with full Concerto">Start with full Concerto</Toggle>
        <Toggle on={!rot.emptyEnergy} onChange={(v) => onSave({ emptyEnergy: !v })} label="Start with full Resonance Energy">Start with full Energy</Toggle>
      </div>
      <p className="text-xs text-muted lg:col-span-3">
        {ui.rotationNote}
      </p>
    </div>
  );
}
