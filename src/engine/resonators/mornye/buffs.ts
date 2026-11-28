import type { KitEffect } from '../types';
import { toggle } from '../define';
import { Group, Stat } from '../../enums';
import { Inherent, Liberation } from './enums';

/**
 * Mornye's own general buffs: inherent skills, Forte and sequences (`seq` = the sequence that unlocks it, 0 = base kit;
 * `maxSeq` = a later sequence replaces it). `team: true`: it also reaches teammates when Mornye is in the team.
 * Buffs for one skill line (its multiplier, its Crit. DMG) are on the line instead: skills.ts `upgrades`.
 * Numbers come from the game text at max level. Edit a value here and the Buffs tab, damage and rotations follow.
 */
export const buffs: KitEffect[] = [
  {
    seq: 0, id: 'c.mor.blueprint', group: Group.Self, source: Inherent.Blueprint,
    text: 'Energy Regen +10%',
    mods: [{ key: Stat.EnergyRegen, value: 10 }],
  },
  {
    seq: 0, team: true, id: 'c.mor.high', group: Group.Self, source: Liberation.HighSyntonyField,
    text: 'Inside High Syntony Field: DEF +20%',
    condition: toggle('Inside High Syntony Field'),
    mods: [{ key: Stat.DefPct, value: 20 }],
  },
];
