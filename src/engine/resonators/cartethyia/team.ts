import type { TeamEffect } from '../types';
import { toggle } from '../define';
import { Element, Group, Mod } from '../../enums';
import { Outro } from './enums';

/**
 * What Cartethyia gives the on-field Resonator as a teammate (Team tab; Outro and other team buffs).
 * `seq` = sequence needed; `onlyFor` = only this on-field Resonator gets it. Sequence buffs marked `team: true`
 * in buffs.ts are added on top.
 */
export const team: TeamEffect[] = [
  {
    seq: 0, id: 'outro', group: Group.Team, source: Outro.WindsDivineBlessing,
    text: 'Aero DMG Amplified against targets with a Negative Status',
    condition: toggle('Target has a Negative Status'),
    mods: [{ key: Mod.Amplify, value: 17.5 }],
    appliesTo: { element: Element.Aero },
  },
];
