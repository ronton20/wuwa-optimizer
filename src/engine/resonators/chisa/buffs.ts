import type { KitEffect } from '../types';
import { stacks, toggle } from '../define';
import { Element, Group, Mod, NegativeStatus, Stat } from '../../enums';
import { Forte, Inherent, Sequence } from './enums';

/**
 * Chisa's own general buffs: inherent skills, Forte and sequences (`seq` = the sequence that unlocks it, 0 = base kit;
 * `maxSeq` = a later sequence replaces it). `team: true`: it also reaches teammates when Chisa is in the team.
 * Buffs for one skill line (its multiplier, its Crit. DMG) are on the line instead: skills.ts `upgrades`.
 * Numbers come from the game text at max level. Edit a value here and the Buffs tab, damage and rotations follow.
 */
export const buffs: KitEffect[] = [
  {
    seq: 0, id: 'c.chisa.thread', group: Group.Self, source: Forte.ThreadOfBane,
    text: 'Targets with Unseen Snare: ignore 18% DEF',
    condition: toggle('Target has Unseen Snare'),
    mods: [{ key: Stat.DefIgnore, value: 18 }],
  },
  {
    seq: 0, team: true, id: 'c.chisa.bane', group: Group.Self, source: Forte.HavocBane,
    text: 'Each Havoc Bane stack on the target: its DEF −2% (game text; up to 3 stacks)',
    condition: stacks('Havoc Bane stacks on the target', 3),
    mods: [{ key: Stat.DefIgnore, value: 2 }],
  },
  {
    seq: 0, id: 'c.chisa.allends', group: Group.Self, source: Inherent.AllEndsHere,
    text: 'After Intro / Liberation: Havoc DMG +20%',
    condition: toggle('After Intro / Liberation'),
    mods: [{ key: Stat.HavocDmg, value: 20 }],
  },
  {
    seq: 1, id: 'c.chisa.s1', group: Group.Sequence, source: Sequence.S1,
    text: 'Inflicting Unseen Snare: ATK +30%',
    condition: toggle('Inflicted Unseen Snare'),
    mods: [{ key: Stat.AtkPct, value: 30 }],
  },
  {
    seq: 2, id: 'c.chisa.s2', group: Group.Sequence, source: Sequence.S2,
    text: 'Ignore 10% Havoc RES',
    mods: [{ key: Mod.ResShred, value: 10 }],
    appliesTo: { element: Element.Havoc },
  },
  {
    seq: 2, team: true, id: 'c.chisa.s2b', group: Group.Sequence, source: Sequence.S2,
    text: 'Thread of Bane: All-Attribute DMG +50%',
    condition: toggle('Has Thread of Bane'),
    mods: [{ key: Stat.AllDmg, value: 50 }],
  },
  {
    seq: 6, team: true, id: 'c.chisa.s6ns', group: Group.Sequence, source: Sequence.S6,
    text: 'Targets with Unseen Snare - Finality take 30% Amplified DMG from Negative Statuses',
    condition: toggle('Target has Unseen Snare', { key: 'c.chisa.s6' }),
    mods: [{ key: Mod.Amplify, value: 30 }],
    appliesTo: { statuses: [NegativeStatus.GlacioChafe, NegativeStatus.GlacioBite, NegativeStatus.AeroErosion, NegativeStatus.SpectroFrazzle, NegativeStatus.ElectroFlare, NegativeStatus.FusionBurst, NegativeStatus.HavocBane] },
  },
  {
    seq: 6, id: 'c.chisa.s6', group: Group.Sequence, source: Sequence.S6ThusHopeIsRekindled,
    text: 'Targets with Unseen Snare - Finality take 40% more DMG from Chisa',
    condition: toggle('Target has Unseen Snare'),
    mods: [{ key: Mod.Amplify, value: 40 }],
  },
];
