import type { KitEffect } from '../types';
import { stacks, toggle } from '../define';
import { Element, Group, Mod, Stat } from '../../enums';
import { Inherent, Liberation, ResonanceMode, Sequence } from './enums';

/**
 * Lucilla's own general buffs: inherent skills, Forte and sequences (`seq` = the sequence that unlocks it, 0 = base kit;
 * `maxSeq` = a later sequence replaces it). `team: true`: it also reaches teammates when Lucilla is in the team.
 * Buffs for one skill line (its multiplier, its Crit. DMG) are on the line instead: skills.ts `upgrades`.
 * Numbers come from the game text at max level. Edit a value here and the Buffs tab, damage and rotations follow.
 */
export const buffs: KitEffect[] = [
  {
    seq: 0, id: 'c.luc.clear', group: Group.Self, mode: ResonanceMode.GlacioChafe, source: Liberation.ClearAsDay,
    text: 'After Clear As Day: Basic Attack DMG +30%',
    condition: toggle('After Clear As Day'),
    mods: [{ key: Stat.BasicDmg, value: 30 }],
  },
  {
    seq: 0, id: 'c.luc.clear.echo', group: Group.Self, mode: ResonanceMode.Echo, source: Liberation.ClearAsDay,
    text: 'After Clear As Day: Echo Skill DMG +30%',
    condition: toggle('After Clear As Day', { key: 'c.luc.clear' }),
    mods: [{ key: Stat.EchoDmg, value: 30 }],
  },
  {
    seq: 0, id: 'c.luc.slow', group: Group.Self, mode: ResonanceMode.GlacioChafe, source: Inherent.SlowMotion,
    text: 'After Spotlight: Glacio RES of nearby targets −8%',
    condition: toggle('After Spotlight'),
    mods: [{ key: Mod.ResShred, value: 8 }],
    appliesTo: { element: Element.Glacio },
  },
  {
    seq: 0, team: true, id: 'c.luc.slow.echo', group: Group.Self, mode: ResonanceMode.Echo, source: Inherent.SlowMotion,
    text: 'After Spotlight: team Echo Skill DMG +25%',
    condition: toggle('After Spotlight', { key: 'c.luc.slow' }),
    mods: [{ key: Stat.EchoDmg, value: 25 }],
  },
  {
    seq: 1, id: 'c.luc.s1', group: Group.Sequence, source: Sequence.S1,
    text: 'After Spotlight: Crit. Rate +20%',
    condition: toggle('After Spotlight', { key: 'c.luc.slow' }),
    mods: [{ key: Stat.CritRate, value: 20 }],
  },
  {
    seq: 2, team: true, id: 'c.luc.s2', group: Group.Sequence, mode: ResonanceMode.Echo, source: Sequence.S2,
    text: 'During Reminiscence (and 30s after): team Echo Skill DMG +40%',
    condition: toggle('Reminiscence active'),
    mods: [{ key: Stat.EchoDmg, value: 40 }],
  },
  {
    seq: 4, id: 'c.luc.s4', group: Group.Sequence, source: Sequence.S4,
    text: 'Each Oblivion: ATK +10% (max 3)',
    condition: stacks('Oblivion stacks', 3),
    mods: [{ key: Stat.AtkPct, value: 10 }],
  },
];
