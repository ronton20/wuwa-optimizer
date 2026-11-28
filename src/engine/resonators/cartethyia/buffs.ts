import type { KitEffect } from '../types';
import { stacks, toggle } from '../define';
import { Group, Mod, NegativeStatus, Stat } from '../../enums';
import { Inherent, Liberation, Sequence } from './enums';

const aeroErosionTaken = [0, 30, 30, 30, 40, 50, 60];

/**
 * Cartethyia's own general buffs: inherent skills, Forte and sequences (`seq` = the sequence that unlocks it, 0 = base kit;
 * `maxSeq` = a later sequence replaces it). `team: true`: it also reaches teammates when Cartethyia is in the team.
 * Buffs for one skill line (its multiplier, its Crit. DMG) are on the line instead: skills.ts `upgrades`.
 * Numbers come from the game text at max level. Edit a value here and the Buffs tab, damage and rotations follow.
 */
export const buffs: KitEffect[] = [
  {
    seq: 0, id: 'c.carte.imprint', group: Group.Self, source: Inherent.WindsIndelibleImprint,
    text: 'Target takes 30% more DMG at 1–3 Aero Erosion stacks, +10% per stack from 4 to 6',
    condition: stacks('Aero Erosion stacks', 6),
    mods: [{ key: Mod.Amplify, value: 0, byStacks: aeroErosionTaken }],
  },
  {
    seq: 0, id: 'c.carte.mandate', group: Group.Self, source: Liberation.AKnightsHeartfeltPrayers,
    text: 'Fleurdelys with Mandate of Divinity in Manifest: Aero Erosion DMG Amplified',
    condition: toggle('Fleurdelys has Mandate of Divinity in Manifest'),
    mods: [{ key: Mod.Amplify, value: 50 }],
    appliesTo: { statuses: [NegativeStatus.AeroErosion] },
  },
  {
    seq: 2, id: 'c.carte.s2max', group: Group.Sequence, source: Sequence.S2,
    text: 'Affects nearby targets',
    condition: toggle('After A Knight\'s Heartfelt Prayers'),
    mods: [],
    raisesMax: { key: 'c.carte.imprint', by: 3, exclusive: 'negativeStatusMax' },
  },
  {
    seq: 4, team: true, id: 'c.carte.s4', group: Group.Sequence, source: Sequence.S4,
    text: 'After a Negative Status: team All-Attribute DMG +20%',
    condition: toggle('Team inflicted a Negative Status'),
    mods: [{ key: Stat.AllDmg, value: 20 }],
  },
];
