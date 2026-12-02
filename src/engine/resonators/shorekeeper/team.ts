import type { TeamEffect } from '../types';
import { toggle } from '../define';
import { Group, Mod, Stat } from '../../enums';
import { Liberation, Outro } from './enums';

/**
 * What Shorekeeper gives the on-field Resonator as a teammate (Team tab; Outro and other team buffs).
 * `seq` = sequence needed; `onlyFor` = only this on-field Resonator gets it. Sequence buffs marked `team: true`
 * in buffs.ts are added on top.
 */
export const team: TeamEffect[] = [
  {
    seq: 0, id: 'outro', group: Group.Team, source: Outro.BinaryButterfly,
    text: 'All DMG Amplified for nearby Resonators',
    condition: toggle('Shorekeeper Outro'),
    mods: [{ key: Mod.Amplify, value: 15 }],
  },
  {
    seq: 0, id: 'inner', group: Group.Team, source: Liberation.InnerStellarealm,
    text: 'Crit. Rate (max at Shorekeeper Energy Regen ≥ 250%)',
    condition: toggle('Inner Stellarealm (or Supernal)'),
    mods: [{ key: Stat.CritRate, value: 0, fromStat: { stat: Stat.EnergyRegen, over: 0, per: 0.05, max: 12.5 } }],
  },
  {
    seq: 0, id: 'supernal', group: Group.Team, source: Liberation.SupernalStellarealm,
    text: 'Crit. DMG (max at Shorekeeper Energy Regen ≥ 250%)',
    condition: toggle('Supernal Stellarealm'),
    mods: [{ key: Stat.CritDmg, value: 0, fromStat: { stat: Stat.EnergyRegen, over: 0, per: 0.1, max: 25 } }],
  },
];
