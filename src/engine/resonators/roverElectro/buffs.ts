import type { KitEffect } from '../types';
import { toggle } from '../define';
import { Group, Stat } from '../../enums';
import { Forte, Inherent, Sequence } from './enums';

/**
 * Rover: Electro's own general buffs: inherent skills, Forte and sequences (`seq` = the sequence that unlocks it, 0 = base kit;
 * `maxSeq` = a later sequence replaces it). `team: true`: it also reaches teammates when Rover: Electro is in the team.
 * Buffs for one skill line (its multiplier, its Crit. DMG) are on the line instead: skills.ts `upgrades`.
 * Numbers come from the game text at max level. Edit a value here and the Buffs tab, damage and rotations follow.
 */
export const buffs: KitEffect[] = [
  {
    seq: 0, team: true, id: 'c.rove.overshock', group: Group.Self, source: Forte.Overshock,
    text: 'Overshock (tapped): team ATK +10%',
    condition: toggle('Tapped Overshock'),
    mods: [{ key: Stat.AtkPct, value: 10 }],
  },
  {
    seq: 0, id: 'c.rove.regression', group: Group.Self, source: Inherent.Regression,
    text: 'Overshock (held): Resonance Skill DMG +20%',
    condition: toggle('Held Overshock (Apex Resonance)'),
    mods: [{ key: Stat.SkillDmg, value: 20 }],
  },
  {
    seq: 5, id: 'c.rove.s5', group: Group.Sequence, source: Sequence.S5,
    text: 'In Apex Resonance: Crit. DMG +20%',
    condition: toggle('Held Overshock (Apex Resonance)', { key: 'c.rove.regression' }),
    mods: [{ key: Stat.CritDmg, value: 20 }],
  },
];
