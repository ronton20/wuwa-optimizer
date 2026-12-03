import type { Character, GameData } from '../../data/types';
import { MACHINES } from '../resonators';
import { genericMachine, TUNE_BREAK, withTuneBreak, type Machine } from './machine';

/** Resonators with a hand-made machine (resonators/<name>/machine.ts); the rest use the generic one. */
export const HAS_MACHINE = Object.keys(MACHINES);

const cache = new WeakMap<Character, Map<string, Machine>>();

/**
 * A Resonator's machine at a sequence level (sequences can change resources and moves). `conditions`: the build's
 * toggles; machines read only their Resonance Mode picks ("….mode" keys) from it.
 */
export function machineFor(characterId: number, data: GameData, sequence = 0, conditions: Record<string, boolean | number> = {}): Machine {
  const c = data.characters.find((x) => x.id === characterId)!;
  if (!cache.has(c)) cache.set(c, new Map());
  const modes = Object.fromEntries(Object.entries(conditions).filter(([k]) => k.endsWith('.mode')));
  const key = `${sequence}|${JSON.stringify(modes)}`;
  const byS = cache.get(c)!;
  if (!byS.has(key)) {
    const m = (MACHINES[c.name] ?? ((x: Character) => genericMachine(x)))(c, sequence, modes);
    byS.set(key, c.skills.some((s) => s.kind === 'TuneBreak') && !m.buttons.some((b) => b.id === TUNE_BREAK.id) ? withTuneBreak(m) : m);
  }
  return byS.get(key)!;
}
