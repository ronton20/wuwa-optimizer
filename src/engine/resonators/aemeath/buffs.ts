import type { KitEffect } from '../types';
import { stacks, toggle } from '../define';
import { DmgType, Group, Mod, Stat } from '../../enums';
import { Inherent, ResonanceMode, Sequence } from './enums';

/**
 * Aemeath's own general buffs: inherent skills, Forte and sequences (`seq` = the sequence that unlocks it, 0 = base kit;
 * `maxSeq` = a later sequence replaces it). `team: true`: it also reaches teammates when Aemeath is in the team.
 * Buffs for one skill line (its multiplier, its Crit. DMG) are on the line instead: skills.ts `upgrades`.
 * Numbers come from the game text at max level. Edit a value here and the Buffs tab, damage and rotations follow.
 */
export const buffs: KitEffect[] = [
  {
    seq: 0, maxSeq: 2, id: 'c.aem.stars.tr', group: Group.Self, mode: ResonanceMode.TuneRupture, source: Inherent.BetweenTheStars,
    text: 'Each Resonator that inflicts Tune Rupture - Shifting: Crit. DMG +20% (max 3)',
    condition: stacks('Resonators that inflicted Tune Rupture - Shifting', 3),
    mods: [{ key: Stat.CritDmg, value: 20 }],
  },
  {
    seq: 0, maxSeq: 2, id: 'c.aem.stars.fb', group: Group.Self, mode: ResonanceMode.FusionBurst, source: Inherent.BetweenTheStars,
    text: 'Each Resonator that inflicts Fusion Burst: Crit. DMG +30% (max 2)',
    condition: stacks('Resonators that inflicted Fusion Burst', 2),
    mods: [{ key: Stat.CritDmg, value: 30 }],
  },
  {
    seq: 3, id: 'c.aem.s3cd', group: Group.Sequence, source: Sequence.S3BetweenTheStarsEnhanced,
    text: 'After the team inflicts Tune Rupture - Shifting / Fusion Burst: Crit. DMG +60%',
    condition: toggle('Team inflicted Tune Rupture - Shifting / Fusion Burst'),
    mods: [{ key: Stat.CritDmg, value: 60 }],
  },
  {
    seq: 4, team: true, id: 'c.aem.s4', group: Group.Sequence, source: Sequence.S4,
    text: 'After Intro / Sync Strike / Seraphic Duet: team All-Attribute DMG +20%',
    condition: toggle('After Intro, Sync Strike or Seraphic Duet'),
    mods: [{ key: Stat.AllDmg, value: 20 }],
  },
  {
    seq: 6, id: 'c.aem.s6', group: Group.Sequence, source: Sequence.S6,
    text: 'Targets take 40% more Resonance Liberation DMG from Aemeath',
    mods: [{ key: Mod.Amplify, value: 40 }],
    appliesTo: { dmgTypes: [DmgType.Liberation] },
  },
  {
    seq: 6, id: 'c.aem.s6.trail', group: Group.Sequence, source: Sequence.S6,
    text: 'Rupturous Trail stack limit 30 → 60 (and 10 more stacks on each Seraphic Duet)',
    mods: [],
    raisesMax: { key: 'c.aem.trail', to: 60 },
  },
  {
    seq: 6, id: 'c.aem.s6.tune', group: Group.Sequence, mode: ResonanceMode.TuneRupture, source: Sequence.S6,
    text: 'Her Tune Rupture DMG can crit: fixed Crit. Rate 80%, Crit. DMG 275%',
    mods: [{ key: Stat.CritRate, value: 80 }, { key: Stat.CritDmg, value: 275 }],
    appliesTo: { dmgTypes: [DmgType.TuneRupture] },
  },
];
