import type { TeamEffect } from '../types';
import { toggle } from '../define';
import { DmgType, Element, Group, Mod, Stat } from '../../enums';
import { Inherent, Outro, OutroSetup, Sequence } from './enums';

/**
 * What Suoming gives the on-field Resonator as a teammate (Team tab; Outro and other team buffs).
 * `seq` = sequence needed; `onlyFor` = only this on-field Resonator gets it. Sequence buffs marked `team: true`
 * in buffs.ts are added on top.
 */
export const team: TeamEffect[] = [
  {
    seq: 0, id: 'outro', group: Group.Team, source: Outro.CanopyRumble,
    text: 'Incoming Resonator: Electro DMG Amplified',
    condition: toggle('Suoming Outro'),
    mods: [{ key: Mod.Amplify, value: 20 }],
    appliesTo: { element: Element.Electro },
  },
  {
    seq: 0, id: 'outro.boon', group: Group.Team, source: Outro.CanopyRumble,
    text: 'With Unison Boon: Resonance Skill DMG Amplified',
    condition: toggle('Incoming Resonator has Unison Boon', { on: false }),
    mods: [{ key: Mod.Amplify, value: 25 }],
    appliesTo: { dmgTypes: [DmgType.Skill] },
  },
  {
    seq: 0, id: 'aligned', group: Group.Team, mode: OutroSetup.AlignedSeals, source: Inherent.SunkenSealForgedLock,
    text: 'Aligned Seals Outro: Electro DMG (30%, up to 40% with Unison Boon)',
    condition: toggle('Aligned Seals Outro'),
    mods: [{ key: Stat.ElectroDmg, value: 30 }],
  },
  {
    seq: 2, id: 's2', group: Group.Team, source: Sequence.S2,
    text: 'Outro: incoming Resonator Crit. DMG (10%, more with Unison Boon)',
    condition: toggle('Suoming Outro', { key: 'outro' }),
    mods: [{ key: Stat.CritDmg, value: 10 }],
  },
];
