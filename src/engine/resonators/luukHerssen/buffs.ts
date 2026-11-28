import type { KitEffect } from '../types';
import { stacks, toggle } from '../define';
import { Group, Mod, Stat } from '../../enums';
import { Inherent, Sequence } from './enums';

/**
 * Luuk Herssen's own general buffs: inherent skills, Forte and sequences (`seq` = the sequence that unlocks it, 0 = base kit;
 * `maxSeq` = a later sequence replaces it). `team: true`: it also reaches teammates when Luuk Herssen is in the team.
 * Buffs for one skill line (its multiplier, its Crit. DMG) are on the line instead: skills.ts `upgrades`.
 * Numbers come from the game text at max level. Edit a value here and the Buffs tab, damage and rotations follow.
 */
export const buffs: KitEffect[] = [
  {
    seq: 0, id: 'c.luuk.diag', group: Group.Self, source: Inherent.UncausedDiagnosis,
    text: 'Against Tune Strain - Interfered: 5% more DMG per 10 Tune Break Boost (max 30%)',
    condition: stacks('Tune Break Boost (in tens)', 6, { start: 0 }),
    mods: [{ key: Mod.Amplify, value: 5 }],
  },
  {
    seq: 0, id: 'c.luuk.atk', group: Group.Self, source: Inherent.UncausedDiagnosis,
    text: 'After the team inflicts Tune Strain - Shifting: ATK +25%',
    condition: toggle('Team inflicted Tune Strain - Shifting'),
    mods: [{ key: Stat.AtkPct, value: 25 }],
  },
  {
    seq: 2, id: 'c.luuk.s2diag', group: Group.Sequence, source: Sequence.S2UncausedDiagnosis,
    text: '10% per 10 Tune Break Boost instead of 5% (max 60%)',
    condition: stacks('Tune Break Boost (in tens)', 6, { start: 0, key: 'c.luuk.diag' }),
    mods: [{ key: Mod.Amplify, value: 5 }],
  },
  {
    seq: 4, team: true, id: 'c.luuk.s4', group: Group.Sequence, source: Sequence.S4,
    text: 'After Tune Break DMG: team deals 20% more DMG',
    condition: toggle('Team dealt Tune Break DMG'),
    mods: [{ key: Mod.Amplify, value: 20 }],
  },
];
