import type { KitEffect } from '../types';
import { toggle } from '../define';
import { Group, Stat } from '../../enums';
import { Inherent, Sequence } from './enums';

/**
 * Hiyuki's own general buffs: inherent skills, Forte and sequences (`seq` = the sequence that unlocks it, 0 = base kit;
 * `maxSeq` = a later sequence replaces it). `team: true`: it also reaches teammates when Hiyuki is in the team.
 * Buffs for one skill line (its multiplier, its Crit. DMG) are on the line instead: skills.ts `upgrades`.
 * Numbers come from the game text at max level. Edit a value here and the Buffs tab, damage and rotations follow.
 */
export const buffs: KitEffect[] = [
  {
    seq: 3, id: 'c.hiyuki.finesnow1', group: Group.Self, source: Inherent.FineSnow,
    text: '1+ Snow Rust (auto at S3): Crit. DMG +40%',
    mods: [{ key: Stat.CritDmg, value: 40 }],
  },
  {
    seq: 0, maxSeq: 2, id: 'c.hiyuki.finesnow1t', group: Group.Self, source: Inherent.FineSnow,
    text: '1+ Snow Rust: Crit. DMG +40%',
    condition: toggle('Snow Rust ≥ 1'),
    mods: [{ key: Stat.CritDmg, value: 40 }],
  },
  {
    seq: 6, id: 'c.hiyuki.s6cd', group: Group.Sequence, source: Sequence.S6,
    text: '2+ Snow Rust: Crit. DMG +40%',
    condition: toggle('Snow Rust ≥ 2'),
    mods: [{ key: Stat.CritDmg, value: 40 }],
  },
  {
    seq: 4, team: true, id: 'c.hiyuki.s4', group: Group.Sequence, source: Sequence.S4,
    text: 'After Resonance Skill: team DMG +20%',
    condition: toggle('After Resonance Skill'),
    mods: [{ key: Stat.AllDmg, value: 20 }],
  },
];
