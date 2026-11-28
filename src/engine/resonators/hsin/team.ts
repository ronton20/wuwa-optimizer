import type { TeamEffect } from '../types';
import { toggle } from '../define';
import { Element, Group, Mod, Stat } from '../../enums';
import { Inherent, Outro, ResonanceMode } from './enums';

/**
 * What Hsin gives the on-field Resonator as a teammate (Team tab; Outro and other team buffs).
 * `seq` = sequence needed; `onlyFor` = only this on-field Resonator gets it. Sequence buffs marked `team: true`
 * in buffs.ts are added on top.
 */
export const team: TeamEffect[] = [
  {
    seq: 0, id: 'outro.flare', group: Group.Team, mode: ResonanceMode.ElectroFlare, source: Outro.HerselfAThousandLanterns,
    text: 'Electro DMG Amplified for the team',
    condition: toggle('Hsin Outro (Nightglow)'),
    mods: [{ key: Mod.Amplify, value: 20 }],
    appliesTo: { element: Element.Electro },
  },
  {
    seq: 0, id: 'outro.uni', group: Group.Team, mode: ResonanceMode.Unison, source: Outro.HerselfAThousandLanterns,
    text: 'Shared Light: all DMG Amplified',
    condition: toggle('Shared Light (gained Unison)'),
    mods: [{ key: Mod.Amplify, value: 20 }],
  },
  {
    seq: 0, id: 'rover', group: Group.Team, mode: ResonanceMode.ElectroFlare, onlyFor: 'Rover: Electro', source: Inherent.TidesOfSuccession,
    text: 'Rover: Electro casts Thunderous Fury with Hsin in the team: Electro DMG',
    condition: toggle('Cast Thunderous Fury (Hsin in team)'),
    mods: [{ key: Stat.ElectroDmg, value: 20 }],
  },
];
