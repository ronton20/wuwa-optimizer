import type { TeamEffect } from '../types';
import { toggle } from '../define';
import { Group, Mod, NegativeStatus } from '../../enums';
import { Outro } from './enums';

/**
 * What Ciaccona gives the on-field Resonator as a teammate (Team tab; Outro and other team buffs).
 * `seq` = sequence needed; `onlyFor` = only this on-field Resonator gets it. Sequence buffs marked `team: true`
 * in buffs.ts are added on top.
 */
export const team: TeamEffect[] = [
  {
    seq: 0, id: 'outro', group: Group.Team, source: Outro.WindcallingTune,
    text: 'Aero Erosion DMG Amplified (30s)',
    condition: toggle('Ciaccona Outro'),
    mods: [{ key: Mod.Amplify, value: 100 }],
    appliesTo: { statuses: [NegativeStatus.AeroErosion] },
  },
];
