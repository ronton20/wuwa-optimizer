import type { KitEffect } from '../types';
import { stacks, toggle } from '../define';
import { Group, Stat } from '../../enums';
import { Forte, Inherent, Sequence } from './enums';

/**
 * Zhezhi's own general buffs: inherent skills, Forte and sequences (`seq` = the sequence that unlocks it, 0 = base kit;
 * `maxSeq` = a later sequence replaces it). `team: true`: it also reaches teammates when Zhezhi is in the team.
 * Buffs for one skill line (its multiplier, its Crit. DMG) are on the line instead: skills.ts `upgrades`.
 * Numbers come from the game text at max level. Edit a value here and the Buffs tab, damage and rotations follow.
 */
export const buffs: KitEffect[] = [
  {
    seq: 0, id: 'c.zz.touch', group: Group.Self, source: Inherent.CalligraphersTouch,
    text: "Each Stroke of Genius / Creation's Zenith: ATK +6% (max 3)",
    condition: stacks("Calligrapher's Touch stacks", 3),
    mods: [{ key: Stat.AtkPct, value: 6 }],
  },
  {
    seq: 0, id: 'c.zz.zenith', group: Group.Self, source: Forte.CreationsZenith,
    text: "After Creation's Zenith: Basic Attack DMG +18%",
    condition: toggle("After Creation's Zenith"),
    mods: [{ key: Stat.BasicDmg, value: 18 }],
  },
  {
    seq: 1, id: 'c.zz.s1', group: Group.Sequence, source: Sequence.S1,
    text: "After Creation's Zenith: Crit. Rate +10%",
    condition: toggle("After Creation's Zenith", { key: 'c.zz.zenith' }),
    mods: [{ key: Stat.CritRate, value: 10 }],
  },
  {
    seq: 3, id: 'c.zz.s3', group: Group.Sequence, source: Sequence.S3,
    text: 'Each Resonance Skill: ATK +15% (max 3)',
    condition: stacks('S3 ATK stacks', 3),
    mods: [{ key: Stat.AtkPct, value: 15 }],
  },
  {
    seq: 4, team: true, id: 'c.zz.s4', group: Group.Sequence, source: Sequence.S4,
    text: 'After Living Canvas: team ATK +20%',
    condition: toggle('After Living Canvas'),
    mods: [{ key: Stat.AtkPct, value: 20 }],
  },
];
