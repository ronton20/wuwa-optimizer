import type { KitEffect } from '../types';
import { toggle } from '../define';
import { Group, Mod, Stat } from '../../enums';
import { Inherent, Liberation, Sequence } from './enums';

/**
 * Lynae's own general buffs: inherent skills, Forte and sequences (`seq` = the sequence that unlocks it, 0 = base kit;
 * `maxSeq` = a later sequence replaces it). `team: true`: it also reaches teammates when Lynae is in the team.
 * Buffs for one skill line (its multiplier, its Crit. DMG) are on the line instead: skills.ts `upgrades`.
 * Numbers come from the game text at max level. Edit a value here and the Buffs tab, damage and rotations follow.
 */
export const buffs: KitEffect[] = [
  {
    seq: 0, team: true, id: 'c.lyn.lib', group: Group.Self, source: Liberation.PrismaticOverblast,
    text: 'After Prismatic Overblast: team deals 24% more DMG',
    condition: toggle('After Prismatic Overblast'),
    mods: [{ key: Mod.Amplify, value: 24 }],
  },
  {
    seq: 0, id: 'c.lyn.optics', group: Group.Self, source: Inherent.AdaptiveOpticsEverydayApplications,
    text: 'After Intro Skill: Spectro DMG +25%',
    condition: toggle('After Intro Skill'),
    mods: [{ key: Stat.SpectroDmg, value: 25 }],
  },
  {
    seq: 2, id: 'c.lyn.s2', group: Group.Sequence, source: Sequence.S2,
    text: 'All DMG Amplified by 25%',
    mods: [{ key: Mod.Amplify, value: 25 }],
  },
  {
    seq: 4, id: 'c.lyn.s4', group: Group.Sequence, source: Sequence.S4,
    text: 'ATK +20%',
    mods: [{ key: Stat.AtkPct, value: 20 }],
  },
];
