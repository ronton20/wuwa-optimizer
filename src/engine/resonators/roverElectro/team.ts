import type { TeamEffect } from '../types';
import { toggle } from '../define';
import { Group, Mod } from '../../enums';
import { Outro } from './enums';

/**
 * What Rover: Electro gives the on-field Resonator as a teammate (Team tab; Outro and other team buffs).
 * `seq` = sequence needed; `onlyFor` = only this on-field Resonator gets it. Sequence buffs marked `team: true`
 * in buffs.ts are added on top.
 */
export const team: TeamEffect[] = [
  {
    seq: 0, id: 'outro', group: Group.Team, source: Outro.RumblingThunders,
    text: 'Electro Core: after inflicting a Negative Status, all DMG Amplified',
    condition: toggle('Inflicted a Negative Status with Electro Core'),
    mods: [{ key: Mod.Amplify, value: 25 }],
  },
];
