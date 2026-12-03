import type { KitEffect } from '../types';
import { strainResponse, toggle } from '../define';
import { Group, Stat } from '../../enums';
import { Sequence } from './enums';

/**
 * Qingxiao's own general buffs: inherent skills, Forte and sequences (`seq` = the sequence that unlocks it, 0 = base kit;
 * `maxSeq` = a later sequence replaces it). `team: true`: it also reaches teammates when Qingxiao is in the team.
 * Buffs for one skill line (its multiplier, its Crit. DMG) are on the line instead: skills.ts `upgrades`.
 * Numbers come from the game text at max level. Edit a value here and the Buffs tab, damage and rotations follow.
 */
export const buffs: KitEffect[] = [
  { ...strainResponse('c.qing.strain', 'Tune Break · Responding to Tune Strain - Interfered'), maxSeq: 5 },
  strainResponse('c.qing.strain6', Sequence.S6, { per: 1.2, seq: 6 }),
  {
    seq: 1, id: 'c.qing.s1', group: Group.Sequence, source: Sequence.S1,
    text: 'Crit. Rate +16%',
    mods: [{ key: Stat.CritRate, value: 16 }],
  },
  {
    seq: 2, id: 'c.qing.s2max', group: Group.Sequence, source: Sequence.S2,
    text: 'Mindlock stack limit 15 → 25',
    mods: [],
    raisesMax: { key: 'c.qing.mindlock', to: 25 },
  },
  {
    seq: 4, team: true, id: 'c.qing.s4', group: Group.Sequence, source: Sequence.S4,
    text: 'After Tune Strain - Shifting: ATK +20%',
    condition: toggle('Inflicted Tune Strain - Shifting'),
    mods: [{ key: Stat.AtkPct, value: 20 }],
  },
];
