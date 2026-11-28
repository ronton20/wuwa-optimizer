import type { TeamEffect } from '../types';
import { toggle } from '../define';
import { Group, Mod, NegativeStatus } from '../../enums';
import { Outro, ResonanceMode } from './enums';

/**
 * What Denia gives the on-field Resonator as a teammate (Team tab; Outro and other team buffs).
 * `seq` = sequence needed; `onlyFor` = only this on-field Resonator gets it. Sequence buffs marked `team: true`
 * in buffs.ts are added on top.
 */
export const team: TeamEffect[] = [
  {
    seq: 0, id: 'outro.burst', group: Group.Team, mode: ResonanceMode.FusionBurst, source: Outro.UnfinishedLies,
    text: 'Fusion Burst DMG Amplified (30s)',
    condition: toggle('Denia Outro (Fusion Burst mode)'),
    mods: [{ key: Mod.Amplify, value: 60 }],
    appliesTo: { statuses: [NegativeStatus.FusionBurst] },
  },
  {
    seq: 0, id: 'outro', group: Group.Team, mode: ResonanceMode.TuneStrain, source: Outro.UnfinishedLies,
    text: 'Incoming Resonator: all DMG Amplified',
    condition: toggle('Denia Outro (Tune Strain mode)'),
    mods: [{ key: Mod.Amplify, value: 15 }],
  },
  {
    seq: 0, id: 'outro.strain', group: Group.Team, mode: ResonanceMode.TuneStrain, source: Outro.UnfinishedLies,
    text: 'After inflicting Tune Strain - Shifting: Amplify raised to 40%',
    condition: toggle('Inflicted Tune Strain - Shifting'),
    mods: [{ key: Mod.Amplify, value: 25 }],
  },
];
