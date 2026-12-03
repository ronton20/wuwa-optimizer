import type { KitEffect } from '../types';
import { strainResponse, toggle } from '../define';
import { Group, Mod, Stat } from '../../enums';
import { Forte, Inherent, Liberation } from './enums';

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
  {
    // Heavy Attack - Inversion: Observation Marker (30s); a Tune Break on it: Interfered Marker (8s, S1: 20s), counted
    // while the target also has Tune Rupture / Strain - Interfered (S1: always). The rotation tracks it (rotation/tune.ts)
    seq: 0, team: true, id: 'c.mor.marker', group: Group.Self, source: Forte.MassEnergyEquivalence,
    text: 'Interfered Marker: the team deals 0.25% more DMG per 1% of Mornye’s Energy Regen over 100% (max 40%)',
    condition: toggle('Target has Interfered Marker'),
    mods: [{ key: Mod.Amplify, value: 0, fromStat: { stat: Stat.EnergyRegen, over: 100, per: 0.25, max: 40 } }],
    appliesTo: { label: 'all hits' },
  },
  strainResponse('c.mor.strain', 'Tune Break · Responding to Tune Strain - Interfered'),
];
