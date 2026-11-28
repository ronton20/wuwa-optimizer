import type { TeamEffect } from '../types';
import { toggle } from '../define';
import { Group } from '../../enums';
import { Outro } from './enums';

/**
 * What Chisa gives the on-field Resonator as a teammate (Team tab; Outro and other team buffs).
 * `seq` = sequence needed; `onlyFor` = only this on-field Resonator gets it. Sequence buffs marked `team: true`
 * in buffs.ts are added on top.
 */
export const team: TeamEffect[] = [
  {
    seq: 0, id: 'outro', group: Group.Team, source: Outro.UnravelingLawZero,
    text: 'Resonant Thread of Closure: Negative Status stack limit on targets',
    condition: toggle('Resonant Thread of Closure'),
    mods: [],
    // every Negative Status stack condition the engine knows about
    raisesMax: { key: 'c.carte.imprint', by: 3, exclusive: 'negativeStatusMax' },
  },
];
