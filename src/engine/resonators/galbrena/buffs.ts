import type { KitEffect } from '../types';
import { stacks, toggle } from '../define';
import { Group, Mod, Stat } from '../../enums';
import { Forte, Inherent, Sequence } from './enums';

/**
 * Galbrena's own general buffs: inherent skills, Forte and sequences (`seq` = the sequence that unlocks it, 0 = base kit;
 * `maxSeq` = a later sequence replaces it). `team: true`: it also reaches teammates when Galbrena is in the team.
 * Buffs for one skill line (its multiplier, its Crit. DMG) are on the line instead: skills.ts `upgrades`.
 * Numbers come from the game text at max level. Edit a value here and the Buffs tab, damage and rotations follow.
 */
export const buffs: KitEffect[] = [
  {
    seq: 0, id: 'c.gal.drive', group: Group.Self, source: Forte.BurningDrive,
    text: 'Burning Drive: ATK +20% (S2: +90%)',
    condition: toggle('Burning Drive active'),
    mods: [{ key: Stat.AtkPct, value: 20 }],
  },
  {
    seq: 0, id: 'c.gal.fated', group: Group.Self, source: Inherent.OathboundHunt,
    text: 'Each Fated End stack: Galbrena\'s DMG Amplified by 5% (max 4)',
    condition: stacks('Fated End stacks', 4),
    mods: [{ key: Mod.Amplify, value: 5 }],
  },
  {
    seq: 2, id: 'c.gal.s2', group: Group.Sequence, source: Sequence.S2,
    text: 'Burning Drive ATK +70% more (90% total)',
    condition: toggle('Burning Drive active', { key: 'c.gal.drive' }),
    mods: [{ key: Stat.AtkPct, value: 70 }],
  },
  {
    seq: 4, team: true, id: 'c.gal.s4', group: Group.Sequence, source: Sequence.S4,
    text: 'After an Echo Skill: team All-Attribute DMG +20%',
    condition: toggle('After an Echo Skill'),
    mods: [{ key: Stat.AllDmg, value: 20 }],
  },
];
