import type { TeamEffect } from '../types';
import { stacks, toggle } from '../define';
import { DmgType, Group, Mod, Stat } from '../../enums';
import { Forte, Liberation, Outro, Sequence } from './enums';

/**
 * What Lily gives the on-field Resonator as a teammate (Team tab; Outro and other team buffs).
 * `seq` = sequence needed; `onlyFor` = only this on-field Resonator gets it. Sequence buffs marked `team: true`
 * in buffs.ts are added on top.
 */
export const team: TeamEffect[] = [
  {
    seq: 0, id: 'outro', group: Group.Team, source: Outro.BloomingFragrance,
    text: 'All DMG Amplified for the team',
    condition: toggle('Lily Outro'),
    mods: [{ key: Mod.Amplify, value: 25 }],
  },
  {
    seq: 0, id: 'aroma', group: Group.Team, source: Liberation.DreamAroma,
    text: 'Each Dream Aroma stack: ATK (max per stack at Lily Energy Regen ≥ 260%)',
    condition: stacks('Dream Aroma stacks', 4),
    mods: [{ key: Stat.AtkPct, value: 0, fromStat: { stat: Stat.EnergyRegen, over: 190, per: 0.1, max: 7 } }],
  },
  {
    seq: 2, id: 'aroma.s2', group: Group.Team, source: Sequence.S2,
    text: 'Each Dream Aroma stack: Crit. Rate and Crit. DMG',
    condition: stacks('Dream Aroma stacks', 4, { key: 'aroma' }),
    mods: [{ key: Stat.CritRate, value: 2 }, { key: Stat.CritDmg, value: 6 }],
  },
  {
    seq: 0, id: 'silvered', group: Group.Team, source: Forte.SilveredDream,
    text: 'Echo Skill Crit. Rate / Crit. DMG (max at Lily Energy Regen ≥ 260%)',
    condition: toggle('Silvered Dream'),
    mods: [{ key: Stat.CritRate, value: 0, fromStat: { stat: Stat.EnergyRegen, over: 190, per: 0.1 / 0.7, max: 10 } }, { key: Stat.CritDmg, value: 0, fromStat: { stat: Stat.EnergyRegen, over: 190, per: 0.2 / 0.7, max: 20 } }],
    appliesTo: { dmgTypes: [DmgType.Echo] },
  },
];
