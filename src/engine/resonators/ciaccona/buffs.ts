import type { KitEffect } from '../types';
import { toggle } from '../define';
import { DmgType, Group, Stat } from '../../enums';
import { BasicAttack, Sequence } from './enums';

/**
 * Ciaccona's own general buffs: inherent skills, Forte and sequences (`seq` = the sequence that unlocks it, 0 = base kit;
 * `maxSeq` = a later sequence replaces it). `team: true`: it also reaches teammates when Ciaccona is in the team.
 * Buffs for one skill line (its multiplier, its Crit. DMG) are on the line instead: skills.ts `upgrades`.
 * Numbers come from the game text at max level. Edit a value here and the Buffs tab, damage and rotations follow.
 */
export const buffs: KitEffect[] = [
  {
    seq: 0, team: true, id: 'c.cia.solo', group: Group.Self, source: BasicAttack.SoloConcert,
    text: 'During Solo Concert: team Aero DMG +24%',
    condition: toggle('Solo Concert active'),
    mods: [{ key: Stat.AeroDmg, value: 24 }],
  },
  {
    seq: 1, id: 'c.cia.s1', group: Group.Sequence, source: Sequence.S1,
    text: 'After a Basic Attack: ATK +35%',
    condition: toggle('After a Basic Attack'),
    mods: [{ key: Stat.AtkPct, value: 35 }],
  },
  {
    seq: 2, team: true, id: 'c.cia.s2', group: Group.Sequence, source: Sequence.S2,
    text: "During Singer's Triple Cadenza: team Aero DMG +40%",
    condition: toggle("During Singer's Triple Cadenza"),
    mods: [{ key: Stat.AeroDmg, value: 40 }],
  },
  {
    seq: 4, id: 'c.cia.s4lib', group: Group.Sequence, source: Sequence.S4,
    text: 'Resonance Liberation DMG ignores 45% DEF',
    mods: [{ key: Stat.DefIgnore, value: 45 }],
    appliesTo: { dmgTypes: [DmgType.Liberation] },
  },
  {
    seq: 5, id: 'c.cia.s5', group: Group.Sequence, source: Sequence.S5,
    text: 'Resonance Liberation DMG +40%',
    mods: [{ key: Stat.LiberationDmg, value: 40 }],
  },
];
