import { useContext } from 'react';
import type { SimResult } from '../../../engine/rotation/sim';
import { ui } from '../../../strings/en';
import { SectionTitle } from '../../components';
import { char, ColorCtx, fmt, secs } from './rotationUi';

/** Moves, Concerto, Glacio Chafe and every timed buff on one time axis. */
export function Timeline({ result, members, hover, onHover, onSelect, onRemove }: { result: SimResult; members: number[]; hover: number | null; onHover: (i: number | null) => void; onSelect: (i: number) => void; onRemove: (i: number) => void }) {
  const color = useContext(ColorCtx);
  const T = Math.max(result.time, 1);
  const pct = (t: number) => `${(t / T) * 100}%`;
  const ticks = Array.from({ length: Math.floor(T / 5) + 1 }, (_, k) => k * 5);
  return (
    <section>
      <SectionTitle>Timeline</SectionTitle>
      {/* a long rotation's lanes scroll here instead of stretching the page */}
      <div className="glass max-h-[26rem] overflow-y-auto rounded-2xl p-4 scroll-thin">
        <div className="relative ml-56 h-4 text-[0.625rem] text-muted">
          {ticks.map((t) => <span key={t} className="absolute -translate-x-1/2 tabular" style={{ left: pct(t) }}>{t}s</span>)}
        </div>
        <div className="flex items-center">
          <span className="w-56 shrink-0 pr-2 text-xs text-muted">Moves</span>
          <div className="relative h-7 flex-1 rounded bg-white/5">
            {result.moves.map((m, k) => (
              <button key={k} onMouseEnter={() => onHover(m.step)} onMouseLeave={() => onHover(null)} onClick={() => onSelect(m.step)} onContextMenu={(e) => { e.preventDefault(); onRemove(m.step); }}
                aria-label={`${char(m.char).name} · ${m.move.label}`} title={`${char(m.char).name} · ${m.move.label} · ${fmt(m.damage)} · ${secs(m.t)}
${ui.removeHint}`}
                className="absolute top-0 h-full border-r border-night-950/80 transition-opacity"
                style={{ left: pct(m.t), width: `max(2px, ${pct(Math.max(m.seconds, 0.05))})`, background: color(m.char), opacity: hover === null || hover === m.step ? (m.via === 'swap' ? 0.55 : 0.9) : 0.3 }} />
            ))}
          </div>
        </div>
        {/* Concerto per Resonator */}
        {members.map((c) => {
          const own = result.moves.filter((m) => m.char === c);
          return (
            <div key={c} className="mt-1.5 flex items-center">
              <span className="w-56 shrink-0 truncate pr-2 text-xs text-muted"><span className="mr-1 inline-block h-2 w-2 rounded-full" style={{ background: color(c) }} />{char(c).name} Concerto</span>
              <div className="relative h-4 flex-1 rounded bg-white/5">
                {own.map((m, k) => {
                  const end = own[k + 1]?.t ?? T;
                  return <span key={k} className="absolute bottom-0" style={{ left: pct(m.t), width: pct(Math.max(0, end - m.t)), height: `${m.concerto}%`, background: m.concerto >= 100 ? '#f2d27a' : `color-mix(in oklab, ${color(c)} 45%, transparent)` }} />;
                })}
              </div>
            </div>
          );
        })}
        {result.moves.some((m) => m.chafe) && (() => {
          const ch = result.moves.filter((m) => m.chafe);
          return (
            <div className="mt-1.5 flex items-center">
              <span className="w-56 shrink-0 truncate pr-2 text-xs text-muted" title="Glacio Chafe stacks on the target (Frostbind marked)">Glacio Chafe on target</span>
              <div className="relative h-4 flex-1 rounded bg-white/5">
                {ch.map((m, k) => {
                  const end = ch[k + 1]?.t ?? T;
                  return <span key={k} className="absolute bottom-0" title={`${m.chafe!.stacks}/${m.chafe!.limit}${m.chafe!.frostbind ? ' · Frostbind' : ''}`}
                    style={{ left: pct(m.t), width: pct(Math.max(0, end - m.t)), height: `${(m.chafe!.stacks / 13) * 100}%`, background: m.chafe!.frostbind ? '#9be7ff' : 'color-mix(in oklab, #9be7ff 45%, transparent)' }} />;
                })}
              </div>
            </div>
          );
        })()}
        {result.lanes.length === 0 && <p className="mt-3 text-xs text-muted">No timed buffs went up in this rotation.</p>}
        {result.lanes.map((l) => (
          <div key={l.key} className="mt-1.5 flex items-center">
            <span className="w-56 shrink-0 truncate pr-2 text-xs" title={`${char(l.owner).name} · ${l.label} · ${l.rule.whileOn ? ui.laneWhileOn(l.rule.whileOn) : l.rule.stacksOf ? ui.laneStacksOf(l.rule.stacksOf) : l.rule.stack ? ui.laneStacks(l.rule.seconds, l.rule.on, l.rule.stack.max) : ui.laneAfter(l.rule.seconds, l.rule.on, l.rule.anyone)}${l.rule.incomingOnly ? ', for the Resonator switched in, until they leave' : ''}`}>
              <span className="mr-1 inline-block h-2 w-2 rounded-full" style={{ background: color(l.owner) }} />{l.label}
            </span>
            <div className="relative h-3 flex-1 rounded bg-white/5">
              {l.intervals.map(([a, b], k) => (
                <span key={k} className="absolute top-0 h-full rounded" style={{ left: pct(a), width: pct(b - a), background: `color-mix(in oklab, ${color(l.owner)} 55%, transparent)` }} />
              ))}
            </div>
          </div>
        ))}
      </div>
    </section>
  );
}
