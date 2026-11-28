import type { TeamEffect } from '../types';
import { toggle } from '../define';
import { DmgType, Element, Group, Mod } from '../../enums';
import { Outro } from './enums';

/**
 * What Lupa gives the on-field Resonator as a teammate (Team tab; Outro and other team buffs).
 * `seq` = sequence needed; `onlyFor` = only this on-field Resonator gets it. Sequence buffs marked `team: true`
 * in buffs.ts are added on top.
 */
export const team: TeamEffect[] = [
  {
    seq: 0, id: 'outro', group: Group.Team, source: Outro.StandByMeWarrior,
    text: 'Incoming Resonator: Fusion DMG Amplified',
    condition: toggle('Lupa Outro'),
    mods: [{ key: Mod.Amplify, value: 20 }],
    appliesTo: { element: Element.Fusion },
  },
  {
    seq: 0, id: 'outro.basic', group: Group.Team, source: Outro.StandByMeWarrior,
    text: 'Incoming Resonator: Basic Attack DMG Amplified',
    condition: toggle('Lupa Outro', { key: 'outro' }),
    mods: [{ key: Mod.Amplify, value: 25 }],
    appliesTo: { dmgTypes: [DmgType.Basic] },
  },
];
