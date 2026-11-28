import type { KitEffect } from '../types';
import { stacks, toggle } from '../define';
import { DmgType, Group, Mod, Stat } from '../../enums';
import { Forte, Inherent, OutroSetup, Sequence } from './enums';

/**
 * Suoming's own general buffs: inherent skills, Forte and sequences (`seq` = the sequence that unlocks it, 0 = base kit;
 * `maxSeq` = a later sequence replaces it). `team: true`: it also reaches teammates when Suoming is in the team.
 * Buffs for one skill line (its multiplier, its Crit. DMG) are on the line instead: skills.ts `upgrades`.
 * Numbers come from the game text at max level. Edit a value here and the Buffs tab, damage and rotations follow.
 */
export const buffs: KitEffect[] = [
  {
    seq: 0, id: 'c.suo.rain', group: Group.Self, source: Inherent.RainSoakedCovenant,
    text: 'After an Intro Skill: Electro DMG +50%',
    condition: toggle('After Intro Skill'),
    mods: [{ key: Stat.ElectroDmg, value: 50 }],
  },
  {
    seq: 0, id: 'c.suo.sealcd', group: Group.Self, mode: OutroSetup.SealMaster, source: Inherent.SunkenSealForgedLock,
    text: 'Seal Master: Crit. DMG +100%',
    mods: [{ key: Stat.CritDmg, value: 100 }],
  },
  {
    seq: 0, id: 'c.suo.boon', group: Group.Self, source: Forte.UnisonBoon,
    text: 'Each Unison Boon stack: +3% total DMG',
    condition: stacks('Unison Boon stacks', 2),
    mods: [{ key: Mod.Amplify, value: 3 }],
  },
  {
    seq: 2, id: 'c.suo.s2', group: Group.Sequence, source: Sequence.S2,
    text: 'Crit. DMG +40%',
    mods: [{ key: Stat.CritDmg, value: 40 }],
  },
  {
    seq: 3, id: 'c.suo.s3', group: Group.Sequence, source: Sequence.S3,
    text: 'After Resonance Liberation: Basic Attack DMG Amplified by 30%',
    condition: toggle('After Resonance Liberation'),
    mods: [{ key: Mod.Amplify, value: 30 }],
    appliesTo: { dmgTypes: [DmgType.Basic] },
  },
  {
    seq: 4, id: 'c.suo.s4', group: Group.Sequence, source: Sequence.S4,
    text: 'ATK +20%',
    mods: [{ key: Stat.AtkPct, value: 20 }],
  },
  {
    seq: 6, id: 'c.suo.s6boon', group: Group.Sequence, source: Sequence.S6,
    text: 'Unison Boon +50% stronger (+1.5% per stack), limit 4',
    condition: stacks('Unison Boon stacks', 2, { key: 'c.suo.boon' }),
    mods: [{ key: Mod.Amplify, value: 1.5 }],
    raisesMax: { key: 'c.suo.boon', to: 4 },
  },
  {
    seq: 6, id: 'c.suo.s6cd', group: Group.Sequence, mode: OutroSetup.SealMaster, source: Sequence.S6,
    text: 'Seal Master: Crit. DMG +200% more',
    mods: [{ key: Stat.CritDmg, value: 200 }],
  },
];
