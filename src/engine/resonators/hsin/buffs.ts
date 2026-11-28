import type { KitEffect } from '../types';
import { stacks, toggle } from '../define';
import { DmgType, Group, Mod, Stat } from '../../enums';
import { Inherent, OtherSource, ResonanceMode, Sequence } from './enums';

// ---------------------------------------------------------------- modelled from the game text, not yet checked in game
/**
 * Hsin's own general buffs: inherent skills, Forte and sequences (`seq` = the sequence that unlocks it, 0 = base kit;
 * `maxSeq` = a later sequence replaces it). `team: true`: it also reaches teammates when Hsin is in the team.
 * Buffs for one skill line (its multiplier, its Crit. DMG) are on the line instead: skills.ts `upgrades`.
 * Numbers come from the game text at max level. Edit a value here and the Buffs tab, damage and rotations follow.
 */
export const buffs: KitEffect[] = [
  {
    seq: 0, id: 'c.hsin.tides.flare', group: Group.Self, mode: ResonanceMode.ElectroFlare, source: Inherent.TidesOfSuccession,
    text: 'Each Resonator that inflicts Electro Flare: Electro DMG +25% (max 2)',
    condition: stacks('Resonators that inflicted Electro Flare', 2),
    mods: [{ key: Stat.ElectroDmg, value: 25 }],
  },
  {
    seq: 0, id: 'c.hsin.tides.rover', group: Group.Self, mode: ResonanceMode.ElectroFlare, source: Inherent.TidesOfSuccession,
    text: 'Rover: Electro in the team casts Intro Skill - Thunderous Fury: Electro DMG +20%',
    condition: toggle('Rover: Electro cast Thunderous Fury', { on: false }),
    mods: [{ key: Stat.ElectroDmg, value: 20 }],
  },
  {
    seq: 0, id: 'c.hsin.tides.uni', group: Group.Self, mode: ResonanceMode.Unison, source: Inherent.TidesOfSuccession,
    text: 'After Intro Skill - Manifold Unison: ATK +50%',
    condition: toggle('After Manifold Unison Intro'),
    mods: [{ key: Stat.AtkPct, value: 50 }],
  },
  {
    seq: 0, id: 'c.hsin.boon', group: Group.Self, mode: ResonanceMode.Unison, source: OtherSource.ResonanceModeUnisonUnisonBoon,
    text: 'Each Unison Boon stack: +3% total DMG',
    condition: stacks('Unison Boon stacks', 2),
    mods: [{ key: Mod.Amplify, value: 3 }],
  },
  {
    seq: 0, id: 'c.hsin.joys', group: Group.Self, mode: ResonanceMode.Unison, source: Inherent.GleaningSimpleJoys,
    text: 'Unison Boon limit +1',
    mods: [],
    raisesMax: { key: 'c.hsin.boon', by: 1 },
  },
  {
    seq: 4, team: true, id: 'c.hsin.s4', group: Group.Sequence, source: Sequence.S4,
    text: 'Team inflicts Electro Flare / gains Unison: team All-Attribute DMG +20%',
    condition: toggle('Electro Flare inflicted or Unison gained'),
    mods: [{ key: Stat.AllDmg, value: 20 }],
  },
  {
    seq: 6, id: 'c.hsin.s6', group: Group.Sequence, source: Sequence.S6,
    text: 'Targets take 40% more Resonance Skill DMG from Hsin; it ignores 20% DEF',
    mods: [{ key: Mod.Amplify, value: 40 }, { key: Stat.DefIgnore, value: 20 }],
    appliesTo: { dmgTypes: [DmgType.Skill] },
  },
  {
    seq: 6, id: 'c.hsin.s6uni', group: Group.Sequence, mode: ResonanceMode.Unison, source: Sequence.S6,
    text: 'Unison Boon limit +1',
    mods: [],
    raisesMax: { key: 'c.hsin.boon', by: 1 },
  },
];
