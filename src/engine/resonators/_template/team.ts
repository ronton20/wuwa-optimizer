import type { TeamEffect } from '../types';
import { toggle } from '../define';
import { Element, Group, Mod, Stat } from '../../enums';
import { Inherent, Outro, ResonanceMode } from './enums';

/**
 * What Template gives the on-field Resonator as a teammate (Team tab; Outro and other team buffs).
 * `seq` = sequence needed; `onlyFor` = only this on-field Resonator gets it. Sequence buffs marked `team: true`
 * in buffs.ts are added on top. Ids are short ('outro', 's4'): they get a slot prefix when collected.
 */
export const team: TeamEffect[] = [
  {
    seq: 0, id: 'outro', group: Group.Team, source: Outro.TemplateOutro,
    text: 'Incoming Resonator: Aero DMG Amplified (14s)',
    condition: toggle('Template Outro'),
    mods: [{ key: Mod.Amplify, value: 20 }],
    appliesTo: { element: Element.Aero },
  },
  {
    seq: 0, id: 'inherent', group: Group.Team, mode: ResonanceMode.OptionB, source: Inherent.TemplateInherent,
    text: 'In Option B: team ATK +10%',
    condition: toggle('Template in Option B'),
    mods: [{ key: Stat.AtkPct, value: 10 }],
  },
];
