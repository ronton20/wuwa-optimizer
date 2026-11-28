import type { KitEffect } from '../types';
import { toggle } from '../define';
import { Group, Stat } from '../../enums';
import { Sequence } from './enums';

/**
 * Suisui's own general buffs: inherent skills, Forte and sequences (`seq` = the sequence that unlocks it, 0 = base kit;
 * `maxSeq` = a later sequence replaces it). `team: true`: it also reaches teammates when Suisui is in the team.
 * Buffs for one skill line (its multiplier, its Crit. DMG) are on the line instead: skills.ts `upgrades`.
 * Numbers come from the game text at max level. Edit a value here and the Buffs tab, damage and rotations follow.
 */
export const buffs: KitEffect[] = [
  {
    seq: 2, id: 'c.sui.s2', group: Group.Sequence, source: Sequence.S2,
    text: 'After a Negative Status inside Ceaseless Landscape: Crit. DMG +50%',
    condition: toggle('Inflicted a Negative Status in Ceaseless Landscape'),
    mods: [{ key: Stat.CritDmg, value: 50 }],
  },
];
