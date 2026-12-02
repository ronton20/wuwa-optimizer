import { useContext, useState, type CSSProperties } from 'react';
import data from '../../../data/current';
import type { MachineState } from '../../../engine/rotation/machine';
import { machineFor } from '../../../engine/rotation/machineFor';
import { maxEnergyOf, type SimMove } from '../../../engine/rotation/sim';
import type { Build } from '../../../engine/types';
import { ui } from '../../../strings/en';
import { CharacterAvatar, Meter } from '../../components';
import { bare, char, ColorCtx, moveIcon } from './rotationUi';

/** One Resonator's buttons at the current point of the rotation, with their Concerto, Energy and gauges. */
export function Palette({ charId, build, state, afterIntro, last, startConcerto, startEnergy, onPress }: {
  charId: number; build?: Build; state: MachineState; afterIntro?: boolean; last?: SimMove; startConcerto: number; startEnergy: number; onPress: (button: string) => void;
}) {
  const color = useContext(ColorCtx);
  const c = char(charId);
  const machine = machineFor(charId, data, build?.sequence ?? 0, build?.conditions);
  const [more, setMore] = useState(false);
  const maxE = maxEnergyOf(c);
  const concerto = last?.concerto ?? startConcerto;
  const energy = startEnergy; // the Energy at this point in the rotation, off-field gains included
  return (
    <div className="rounded-2xl border border-white/10 bg-black/25 p-3" style={{ '--accent': color(charId) } as CSSProperties}>
      <div className="mb-2 flex items-center gap-2">
        <CharacterAvatar id={charId} style={{ boxShadow: `0 0 0 2px ${color(charId)}` }} />
        <span className="font-display tracking-wide">{c.name}</span>
        {afterIntro && <span className="ml-auto rounded-full border border-[var(--accent)] px-2 py-0.5 text-[0.625rem] uppercase tracking-wider text-ink/90" title={ui.afterIntroHint}>{ui.afterIntro}</span>}
        {state.air && <span className={`${afterIntro ? '' : 'ml-auto '}rounded-full border border-white/20 px-2 py-0.5 text-[0.625rem] uppercase tracking-wider text-muted`} title="In the air: Basic and Skill do their mid-air versions">Mid-air</span>}
      </div>
      <div className="mb-2 grid grid-cols-2 gap-x-3 gap-y-1">
        <Meter label="Concerto" value={concerto} max={100} tint={concerto >= 100 ? '#f2d27a' : undefined} />
        {maxE > 0 && <Meter label="Energy" value={energy} max={maxE} />}
        {machine.gauges?.(state).map((g) => <Meter key={g.label} {...g} />)}
      </div>
      <div className="flex flex-wrap gap-1">
        {machine.buttons.map((b) => {
          const { move } = machine.press(state, b.id);
          const icon = moveIcon(charId, move, build);
          const ready = move.special && !move.warn;
          return (
            <button key={b.id} onClick={() => onPress(b.id)} title={`${move.label}${ready ? `\n${ui.moveReady}` : ''}${move.warn ? `\n⚠ ${move.warn}` : ''}${b.hint ? `\n${b.hint}` : ''}`}
              className="group flex w-[4.6rem] flex-col items-center gap-1 rounded-xl p-1.5 text-[0.625rem] leading-tight text-muted transition hover:bg-white/5 hover:text-ink active:scale-95">
              <span className={`relative grid h-10 w-10 place-items-center rounded-full border bg-night-900 transition group-hover:border-[var(--accent)] ${ready ? 'border-[var(--accent)]' : 'border-white/15'}`}
                style={ready ? { boxShadow: '0 0 12px color-mix(in oklab, var(--accent) 70%, transparent)' } : undefined}>
                {icon ? <img src={icon} alt="" className="h-7 w-7 object-contain" /> : <span className="font-display text-sm">{b.label[0]}</span>}
                {move.warn && <span className="absolute -top-0.5 -right-0.5 h-2 w-2 rounded-full bg-fusion" />}
              </span>
              <span className="text-center text-ink/90">{b.label}</span>
              {move.timing !== 'echo' && bare(move.label) !== b.label && <span className="line-clamp-2 text-center text-[0.5625rem] text-muted">{bare(move.label)}</span>}
            </button>
          );
        })}
      </div>
      <button onClick={() => setMore(!more)} aria-expanded={more} className="mt-2 text-xs text-muted hover:text-ink">{more ? 'Fewer moves ▴' : `Every move (${machine.exact.length}) ▾`}</button>
      {more && (
        <div className="scroll-thin mt-2 max-h-56 space-y-0.5 overflow-y-auto pr-1">
          {machine.exact.map((b) => {
            const { move } = machine.press(state, b.id);
            const icon = moveIcon(charId, move, build);
            return (
              <button key={b.id} onClick={() => onPress(b.id)} className="flex w-full items-center gap-2 rounded-lg px-2 py-1 text-left text-xs text-muted hover:bg-white/5 hover:text-ink">
                {icon && <img src={icon} alt="" className="h-4 w-4" />}
                {b.label}
              </button>
            );
          })}
        </div>
      )}
    </div>
  );
}
