import type { KitEffect } from '../types';
import { stacks, toggle } from '../define';
import { Element, Group, Mod, Stat } from '../../enums';
import { Inherent, Liberation, ResonanceMode, Sequence } from './enums';

/**
 * Denia's own general buffs: inherent skills, Forte and sequences (`seq` = the sequence that unlocks it, 0 = base kit;
 * `maxSeq` = a later sequence replaces it). `team: true`: it also reaches teammates when Denia is in the team.
 * Buffs for one skill line (its multiplier, its Crit. DMG) are on the line instead: skills.ts `upgrades`.
 * Numbers come from the game text at max level. Edit a value here and the Buffs tab, damage and rotations follow.
 */
export const buffs: KitEffect[] = [
  {
    seq: 0, id: 'c.den.breakdown', group: Group.Self, source: Liberation.EntropyShiftBreakdownForm,
    text: 'Entropy Shift: Breakdown Form: ATK +30%',
    condition: toggle('Entropy Shift: Breakdown Form'),
    mods: [{ key: Stat.AtkPct, value: 30 }],
  },
  {
    seq: 0, team: true, id: 'c.den.etched', group: Group.Self, mode: ResonanceMode.FusionBurst, source: Inherent.EtchedColors,
    text: 'In an Entropy Shift state: team Fusion DMG +30%',
    condition: toggle('Denia in an Entropy Shift state'),
    mods: [{ key: Stat.FusionDmg, value: 30 }],
  },
  {
    seq: 1, id: 'c.den.s1', group: Group.Sequence, source: Sequence.S1,
    text: 'Crit. DMG +30%',
    mods: [{ key: Stat.CritDmg, value: 30 }],
  },
  {
    seq: 2, team: true, id: 'c.den.s2', group: Group.Sequence, mode: ResonanceMode.FusionBurst, source: Sequence.S2,
    text: 'After inflicting Fusion Burst: Fusion DMG +50%',
    condition: toggle('Inflicted Fusion Burst'),
    mods: [{ key: Stat.FusionDmg, value: 50 }],
  },
  {
    seq: 2, id: 'c.den.s2res', group: Group.Sequence, mode: ResonanceMode.FusionBurst, source: Sequence.S2DegenerateVoidmatter,
    text: 'Each stack: ignore 1% Fusion RES (max 10)',
    condition: stacks('Degenerate Voidmatter stacks', 10),
    mods: [{ key: Mod.ResShred, value: 1 }],
    appliesTo: { element: Element.Fusion },
  },
  {
    seq: 3, id: 'c.den.s3cores', group: Group.Sequence, source: Sequence.S3,
    text: 'Holds up to 5 Dark Cores',
    mods: [],
    raisesMax: { key: 'c.den.cores', to: 5 },
  },
  {
    seq: 6, id: 'c.den.s6', group: Group.Sequence, source: Sequence.S6,
    text: 'In an Entropy Shift state: ATK +60%, Fusion DMG +60%',
    condition: toggle('Denia in an Entropy Shift state', { key: 'c.den.etched' }),
    mods: [{ key: Stat.AtkPct, value: 60 }, { key: Stat.FusionDmg, value: 60 }],
  },
];
