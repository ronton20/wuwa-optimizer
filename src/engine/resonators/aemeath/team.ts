import type { TeamEffect } from '../types';
import { toggle } from '../define';
import { Group, Mod } from '../../enums';
import { Outro } from './enums';

/**
 * What Aemeath gives the on-field Resonator as a teammate (Team tab; Outro and other team buffs).
 * `seq` = sequence needed; `onlyFor` = only this on-field Resonator gets it. Sequence buffs marked `team: true`
 * in buffs.ts are added on top.
 */
export const team: TeamEffect[] = [
  {
    seq: 0, id: 'outro', group: Group.Team, source: Outro.SilentProtection,
    text: 'All DMG Amplified for the team (except Aemeath)',
    condition: toggle('Aemeath Outro'),
    mods: [{ key: Mod.Amplify, value: 10 }],
  },
  {
    seq: 0, id: 'outro.more', group: Group.Team, source: Outro.SilentProtection,
    text: 'Inflicts Fusion Burst / Tune Rupture - Shifting (matching her mode): Amplify raised to 20%',
    condition: toggle('Inflicts Fusion Burst / Tune Rupture - Shifting'),
    mods: [{ key: Mod.Amplify, value: 10 }],
  },
];
