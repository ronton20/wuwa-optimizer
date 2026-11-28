import type { TeamEffect } from '../types';
import { toggle } from '../define';
import { DmgType, Group, Mod } from '../../enums';
import { Outro, Sequence } from './enums';

/**
 * What Lynae gives the on-field Resonator as a teammate (Team tab; Outro and other team buffs).
 * `seq` = sequence needed; `onlyFor` = only this on-field Resonator gets it. Sequence buffs marked `team: true`
 * in buffs.ts are added on top.
 */
export const team: TeamEffect[] = [
  {
    seq: 0, id: 'outro', group: Group.Team, source: Outro.LetsHitTheRoad,
    text: 'Incoming Resonator: all DMG Amplified, Resonance Liberation DMG Amplified',
    condition: toggle('Lynae Outro'),
    mods: [{ key: Mod.Amplify, value: 15 }],
  },
  {
    seq: 0, id: 'outro.lib', group: Group.Team, source: Outro.LetsHitTheRoad,
    text: 'Incoming Resonator: Resonance Liberation DMG Amplified',
    condition: toggle('Lynae Outro', { key: 'outro' }),
    mods: [{ key: Mod.Amplify, value: 25 }],
    appliesTo: { dmgTypes: [DmgType.Liberation] },
  },
  {
    seq: 2, id: 's2', group: Group.Team, source: Sequence.S2,
    text: 'Outro: incoming Resonator all DMG Amplified',
    condition: toggle('Lynae Outro', { key: 'outro' }),
    mods: [{ key: Mod.Amplify, value: 25 }],
  },
];
