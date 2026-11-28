import type { TeamEffect } from '../types';
import { stacks, toggle } from '../define';
import { DmgType, Element, Group, Mod, Stat } from '../../enums';
import { Forte, Inherent, Outro, ResonanceMode } from './enums';

/**
 * What Lucilla gives the on-field Resonator as a teammate (Team tab; Outro and other team buffs).
 * `seq` = sequence needed; `onlyFor` = only this on-field Resonator gets it. Sequence buffs marked `team: true`
 * in buffs.ts are added on top.
 */
export const team: TeamEffect[] = [
  {
    seq: 0, id: 'inherent', group: Group.Team, mode: ResonanceMode.GlacioChafe, source: Inherent.SlowMotion,
    text: 'After Spotlight: Glacio RES of nearby targets reduced',
    condition: toggle('After Lucilla\'s Spotlight'),
    mods: [{ key: Mod.ResShred, value: 8 }],
    appliesTo: { element: Element.Glacio },
  },
  {
    seq: 0, id: 'outro.echo', group: Group.Team, mode: ResonanceMode.Echo, source: Outro.Montage,
    text: 'Incoming Resonator: Echo Skill DMG Amplified',
    condition: toggle('Lucilla Outro (Echo mode)'),
    mods: [{ key: Mod.Amplify, value: 50 }],
    appliesTo: { dmgTypes: [DmgType.Echo] },
  },
  {
    seq: 0, id: 'zoom', group: Group.Team, mode: ResonanceMode.Echo, source: Forte.Zoom,
    text: 'Each Zoom stack: active Resonator\'s Echo Skill Crit. DMG +10% (up to 4 with Remembrance)',
    condition: stacks('Zoom stacks', 4),
    mods: [{ key: Stat.CritDmg, value: 10 }],
    appliesTo: { dmgTypes: [DmgType.Echo] },
  },
];
