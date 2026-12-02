import { useContext, type CSSProperties } from 'react';
import type { RotationStep, SimMove } from '../../../engine/rotation/sim';
import { actionTime } from '../../../engine/rotation/timing';
import { ui } from '../../../strings/en';
import { Button, Input, Label, Segmented, Toggle } from '../../components';
import { char, ColorCtx, fmt, secs } from './rotationUi';

const SWAPS = ['auto', 'intro', 'quick'] as const;

/** The selected step: its damage per hit, buffs up, time, swap cancel, and choices. */
export function StepDetail({ i, step, moves, freeze, swap, onPatch, onRemove, onShift, onClose }: {
  i: number; step: RotationStep; moves: SimMove[]; freeze: boolean; swap?: 'intro' | 'quick';
  onPatch: (p: Partial<RotationStep>) => void; onRemove: () => void; onShift: (d: -1 | 1) => void; onClose: () => void;
}) {
  const color = useContext(ColorCtx);
  const press = moves.find((m) => m.via === 'press');
  const deflt = press ? actionTime(char(press.char).name, press.move, freeze) : undefined;
  const warns = moves.flatMap((m) => m.warn);
  return (
    <div className="glass mt-2 rounded-2xl p-4" style={{ '--accent': color(step.char) } as CSSProperties}>
      <div className="flex flex-wrap items-center gap-3">
        <span className="font-display tracking-wide">#{i + 1} · {char(step.char).name} · {press?.move.label}</span>
        <span className="text-sm text-muted">at {secs(press?.t ?? 0)}</span>
        <div className="ml-auto flex gap-2 text-xs">
          <Button size="sm" onClick={() => onShift(-1)} aria-label="Move earlier">←</Button>
          <Button size="sm" onClick={() => onShift(1)} aria-label="Move later">→</Button>
          <Button size="sm" variant="danger" onClick={onRemove}>Remove</Button>
          <Button size="sm" onClick={onClose} className="text-muted hover:text-ink">Done</Button>
        </div>
      </div>
      {warns.length > 0 && <ul className="mt-2 space-y-0.5 text-xs text-fusion">{warns.map((w) => <li key={w}>⚠ {w}</li>)}</ul>}

      <div className="mt-3 grid gap-4 md:grid-cols-2">
        <div className="space-y-2 text-sm">
          {moves.map((m, k) => (
            <div key={k}>
              <div className="flex justify-between gap-3">
                <span className={m.via === 'swap' ? 'text-muted' : ''}>{m.via === 'swap' ? `${char(m.char).name} · ${m.move.label}` : m.move.label}</span>
                <span className="tabular">{fmt(m.damage)}</span>
              </div>
              {m.hits.length > 1 && m.hits.map((h, j) => (
                <div key={j} className="flex justify-between gap-3 pl-3 text-xs text-muted">
                  <span>{h.row.row.replace(/ DMG$/, '')}{h.by !== undefined && h.by !== m.char && <> ({char(h.by).name})</>}</span><span className="tabular">{fmt(h.value)}</span>
                </div>
              ))}
              {m.move.rows.length === 0 && m.move.kind !== 'Outro' && <div className="pl-3 text-xs text-muted">No damage of its own.</div>}
              {m.chafe && (
                <div className="pl-3 text-xs text-muted">
                  Glacio Chafe +{m.chafe.inflicted} → <span className="tabular text-ink">{m.chafe.stacks}/{m.chafe.limit}</span>
                  {m.chafe.frostbind && <span className="text-[#9be7ff]"> · Frostbind (−10)</span>}
                  {m.chafe.snowRust > 0 && <> · Snow Rust {m.chafe.snowRust}</>}
                  {m.chafe.bites > 0 && <> · Glacio Bite ×{m.chafe.bites} (estimate)</>}
                </div>
              )}
              <div className="pl-3 text-xs text-muted">Concerto after: <span className="tabular text-ink">{Math.floor(m.concerto)}</span>{m.maxEnergy > 0 && <> · Energy after: <span className="tabular text-ink">{Math.floor(m.energy)}/{m.maxEnergy}</span></>}</div>
            </div>
          ))}
        </div>
        <div className="space-y-3 text-sm">
          <div>
            <Label className="mb-1">Timed buffs up</Label>
            {press && press.buffs.length
              ? <ul className="flex flex-wrap gap-1.5">{press.buffs.map((b) => <li key={b} className="rounded-full border border-[var(--accent)]/40 px-2 py-0.5 text-xs">{b}</li>)}</ul>
              : <p className="text-xs text-muted">None</p>}
          </div>
          {press && press.always.length > 0 && (
            <div>
              <Label className="mb-1" title={ui.otherBuffsHint}>Other buffs counted</Label>
              <ul className="flex flex-wrap gap-1.5">{press.always.map((b) => <li key={b} className="rounded-full border border-white/15 px-2 py-0.5 text-xs text-muted">{b}</li>)}</ul>
            </div>
          )}
          <label className="flex items-center gap-2">
            <span className="text-muted">{ui.time}</span>
            <Input type="number" min={0} step={0.1} value={step.seconds ?? ''} placeholder={(deflt?.seconds ?? 0).toFixed(1)}
              onChange={(e) => onPatch({ seconds: e.target.value === '' ? undefined : Math.max(0, Number(e.target.value)) })}
              className="w-20 !py-1 !text-left" />
            <span className="text-xs text-muted">s {step.seconds === undefined && deflt ? ui.timeSource[deflt.source] : ''}</span>
          </label>
          <Toggle on={!!step.cancel} onChange={(v) => onPatch({ cancel: v || undefined })} label={ui.swapCancel} title={ui.swapCancelHint}>
            <span className="text-muted">{ui.swapCancel}</span>
          </Toggle>
          {press?.move.choice && (
            <div className="flex flex-wrap items-center gap-2">
              <span className="text-muted">{press.move.choice.label}</span>
              <Segmented size="xs" options={press.move.choice.options} value={press.move.choice.value} onChange={(k) => onPatch({ option: k })} label={press.move.choice.label} />
            </div>
          )}
          {swap && (
            <div className="flex flex-wrap items-center gap-2">
              <span className="text-muted">Switch</span>
              <Segmented size="xs" options={['By Concerto', 'Outro + Intro', 'Plain switch']} value={SWAPS.indexOf(step.swap ?? 'auto')}
                onChange={(k) => onPatch({ swap: k === 0 ? undefined : SWAPS[k] })} label="Switch" />
              <span className="text-xs text-muted">({swap === 'intro' ? 'Outro + Intro' : 'plain switch'})</span>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
