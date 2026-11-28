import type { KitEffect } from '../types';
import { toggle } from '../define';
import { Group, Stat } from '../../enums';
import { Inherent, Sequence } from './enums';

/**
 * Shorekeeper's own general buffs: inherent skills, Forte and sequences (`seq` = the sequence that unlocks it, 0 = base kit;
 * `maxSeq` = a later sequence replaces it). `team: true`: it also reaches teammates when Shorekeeper is in the team.
 * Buffs for one skill line (its multiplier, its Crit. DMG) are on the line instead: skills.ts `upgrades`.
 * Numbers come from the game text at max level. Edit a value here and the Buffs tab, damage and rotations follow.
 */
export const buffs: KitEffect[] = [
  {
    seq: 0, id: 'c.sk.gravity', group: Group.Self, source: Inherent.SelfGravitation,
    text: 'Inside a Stellarealm: Energy Regen +10%',
    condition: toggle('Inside a Stellarealm'),
    mods: [{ key: Stat.EnergyRegen, value: 10 }],
  },
  {
    seq: 2, team: true, id: 'c.sk.s2', group: Group.Sequence, source: Sequence.S2,
    text: 'Inside the Stellarealm: ATK +40%',
    condition: toggle('Inside the Stellarealm'),
    mods: [{ key: Stat.AtkPct, value: 40 }],
  },
];
