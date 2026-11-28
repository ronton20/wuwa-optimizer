import type { TeamEffect } from '../types';
import { toggle } from '../define';
import { Element, Group, Mod } from '../../enums';
import { Outro } from './enums';

/**
 * What Hiyuki gives the on-field Resonator as a teammate (Team tab; Outro and other team buffs).
 * `seq` = sequence needed; `onlyFor` = only this on-field Resonator gets it. Sequence buffs marked `team: true`
 * in buffs.ts are added on top.
 */
export const team: TeamEffect[] = [
  {
    seq: 0, id: 'outro', group: Group.Team, source: Outro.SnowlightBlessing,
    text: 'Glacio DMG Amplified against targets with Glacio Chafe',
    condition: toggle('Target has Glacio Chafe'),
    mods: [{ key: Mod.Amplify, value: 20 }],
    appliesTo: { element: Element.Glacio },
  },
];
