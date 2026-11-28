import type { TeamEffect } from '../types';
import { toggle } from '../define';
import { DmgType, Element, Group, Mod } from '../../enums';
import { Outro } from './enums';

/**
 * What Zhezhi gives the on-field Resonator as a teammate (Team tab; Outro and other team buffs).
 * `seq` = sequence needed; `onlyFor` = only this on-field Resonator gets it. Sequence buffs marked `team: true`
 * in buffs.ts are added on top.
 */
export const team: TeamEffect[] = [
  {
    seq: 0, id: 'outro', group: Group.Team, source: Outro.CarveAndDraw,
    text: 'Incoming Resonator: Glacio DMG Amplified',
    condition: toggle('Zhezhi Outro'),
    mods: [{ key: Mod.Amplify, value: 20 }],
    appliesTo: { element: Element.Glacio },
  },
  {
    seq: 0, id: 'outro.skill', group: Group.Team, source: Outro.CarveAndDraw,
    text: 'Incoming Resonator: Resonance Skill DMG Amplified',
    condition: toggle('Zhezhi Outro', { key: 'outro' }),
    mods: [{ key: Mod.Amplify, value: 25 }],
    appliesTo: { dmgTypes: [DmgType.Skill] },
  },
];
