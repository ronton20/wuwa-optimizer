import type { KitEffect } from '../types';
import { toggle } from '../define';
import { Group, Stat } from '../../enums';
import { Liberation, Sequence } from './enums';

/**
 * Carlotta's own general buffs: inherent skills, Forte and sequences (`seq` = the sequence that unlocks it, 0 = base kit;
 * `maxSeq` = a later sequence replaces it). `team: true`: it also reaches teammates when Carlotta is in the team.
 * Buffs for one skill line (its multiplier, its Crit. DMG) are on the line instead: skills.ts `upgrades`.
 * Numbers come from the game text at max level. Edit a value here and the Buffs tab, damage and rotations follow.
 */
export const buffs: KitEffect[] = [
  {
    seq: 0, id: 'c.carl.decon', group: Group.Self, source: Liberation.Deconstruction,
    text: 'Targets with Deconstruction: ignore 18% DEF',
    condition: toggle('Target has Deconstruction'),
    mods: [{ key: Stat.DefIgnore, value: 18 }],
  },
  {
    seq: 1, id: 'c.carl.s1', group: Group.Sequence, source: Sequence.S1,
    text: 'Against Deconstruction: Crit. Rate +12.5%',
    condition: toggle('Target has Deconstruction', { key: 'c.carl.decon' }),
    mods: [{ key: Stat.CritRate, value: 12.5 }],
  },
  {
    seq: 4, team: true, id: 'c.carl.s4', group: Group.Sequence, source: Sequence.S4,
    text: 'After a Heavy Attack: team Resonance Skill DMG +25%',
    condition: toggle('After a Heavy Attack'),
    mods: [{ key: Stat.SkillDmg, value: 25 }],
  },
];
