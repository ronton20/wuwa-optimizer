import type { TeamEffect } from '../types';
import { toggle } from '../define';
import { Element, Group, Mod, Stat } from '../../enums';
import { Liberation, Outro, Sequence } from './enums';

/**
 * What Suisui gives the on-field Resonator as a teammate (Team tab; Outro and other team buffs).
 * `seq` = sequence needed; `onlyFor` = only this on-field Resonator gets it. Sequence buffs marked `team: true`
 * in buffs.ts are added on top.
 */
export const team: TeamEffect[] = [
  {
    seq: 0, id: 'outro', group: Group.Team, source: Outro.RipplingWaters,
    text: 'All DMG Amplified for the team',
    condition: toggle('Suisui Outro'),
    mods: [{ key: Mod.Amplify, value: 25 }],
  },
  {
    seq: 0, id: 'outro.shadows', group: Group.Team, source: Outro.RipplingWaters,
    text: '400+ Floral Epistle: Reflecting Shadows — more DMG (0.2% per 1% of Suisui\'s Energy Regen over 200%, max 12%)',
    condition: toggle('Reflecting Shadows (400+ Floral Epistle)'),
    mods: [{ key: Mod.Amplify, value: 0, fromStat: { stat: Stat.EnergyRegen, over: 200, per: 0.2, max: 12 } }],
  },
  {
    seq: 2, id: 's2', group: Group.Team, source: Sequence.S2,
    text: 'After a Negative Status inside Ceaseless Landscape: Crit. DMG',
    condition: toggle('Inflicted a Negative Status (Suisui S2)'),
    mods: [{ key: Stat.CritDmg, value: 50 }],
  },
  {
    seq: 0, id: 'landscape', group: Group.Team, source: Liberation.CeaselessLandscape,
    text: 'Negative Status stack limit on targets',
    condition: toggle('Ceaseless Landscape active'),
    mods: [],
    raisesMax: { key: 'c.carte.imprint', by: 3, exclusive: 'negativeStatusMax' },
  },
  {
    seq: 0, id: 'landscape.havoc', group: Group.Team, source: Liberation.CeaselessLandscape,
    text: 'After consuming Havoc Bane: Havoc DMG ignores DEF and Havoc RES',
    condition: toggle('Consumed Havoc Bane in Ceaseless Landscape', { on: false }),
    mods: [{ key: Stat.DefIgnore, value: 6 }, { key: Mod.ResShred, value: 12 }],
    appliesTo: { element: Element.Havoc },
  },
  {
    seq: 0, id: 'outro.mist', group: Group.Team, source: Outro.RipplingWaters,
    text: '600 Floral Epistle: Undulating Mist ATK (max at Suisui Energy Regen ≥ 260%)',
    condition: toggle('Undulating Mist (600 Floral Epistle)', { on: false }),
    mods: [{ key: Stat.AtkPct, value: 0, fromStat: { stat: Stat.EnergyRegen, over: 200, per: 0.1 / 0.12, max: 50 } }],
  },
];
