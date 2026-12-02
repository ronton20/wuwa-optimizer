import type { TeamEffect } from '../types';
import { toggle } from '../define';
import { Group, Mod, Stat } from '../../enums';
import { Outro, Sequence } from './enums';

/**
 * What Mornye gives the on-field Resonator as a teammate (Team tab; Outro and other team buffs).
 * `seq` = sequence needed; `onlyFor` = only this on-field Resonator gets it. Sequence buffs marked `team: true`
 * in buffs.ts are added on top.
 */
export const team: TeamEffect[] = [
  {
    seq: 0, id: 'outro', group: Group.Team, source: Outro.Recursion,
    text: 'All DMG Amplified for the team',
    condition: toggle('Mornye Outro'),
    mods: [{ key: Mod.Amplify, value: 25 }],
  },
  {
    seq: 2, id: 's2', group: Group.Team, source: Sequence.S2,
    text: 'Against Interfered Marker: Crit. DMG (max at Mornye Energy Regen ≥ 260%)',
    condition: toggle('Target has Interfered Marker'),
    mods: [{ key: Stat.CritDmg, value: 0, fromStat: { stat: Stat.EnergyRegen, over: 100, per: 0.2, max: 32 } }],
  },
];
