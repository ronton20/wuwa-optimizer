import type { KitEffect } from '../types';
import { stacks, toggle } from '../define';
import { Element, Group, Mod, Stat } from '../../enums';
import { Forte, Inherent, Liberation, Sequence } from './enums';

/**
 * Lupa's own general buffs: inherent skills, Forte and sequences (`seq` = the sequence that unlocks it, 0 = base kit;
 * `maxSeq` = a later sequence replaces it). `team: true`: it also reaches teammates when Lupa is in the team.
 * Buffs for one skill line (its multiplier, its Crit. DMG) are on the line instead: skills.ts `upgrades`.
 * Numbers come from the game text at max level. Edit a value here and the Buffs tab, damage and rotations follow.
 */
export const buffs: KitEffect[] = [
  {
    seq: 0, id: 'c.lupa.banner', group: Group.Self, source: Forte.WildfireBanner,
    text: 'After Feral Fang / Wolf\'s attacks / Liberation: ATK +12%',
    condition: toggle('Wildfire Banner active'),
    mods: [{ key: Stat.AtkPct, value: 12 }],
  },
  {
    seq: 0, team: true, id: 'c.lupa.pack', group: Group.Self, source: Liberation.PackHunt,
    text: 'Pack Hunt: ATK +6% per stack (max 18%)',
    condition: stacks('Pack Hunt stacks', 3),
    mods: [{ key: Stat.AtkPct, value: 6 }],
  },
  {
    seq: 0, maxSeq: 2, team: true, id: 'c.lupa.packboss', group: Group.Self, source: Liberation.PackHunt,
    text: 'Against Overlord / Calamity: Fusion DMG +10% (+10% with 3 Fusion Resonators)',
    condition: stacks('Pack Hunt vs boss (1 = boss, 2 = boss with 3 Fusion Resonators)', 2, { start: 0 }),
    mods: [{ key: Stat.FusionDmg, value: 10 }],
  },
  {
    seq: 0, maxSeq: 2, team: true, id: 'c.lupa.glory', group: Group.Self, source: Inherent.ApplauseOfVictoryGlory,
    text: 'Glory: ignore 3% Fusion RES, +3% per other Fusion Resonator; 15% with 3 Fusion Resonators',
    condition: stacks('Other Fusion Resonators in the team', 2, { start: 0 }),
    mods: [{ key: Mod.ResShred, value: 0, byStacks: [3, 6, 15] }],
    appliesTo: { element: Element.Fusion },
  },
  {
    seq: 1, id: 'c.lupa.s1', group: Group.Sequence, source: Sequence.S1,
    text: 'After Fire-Kissed Glory: Crit. Rate +20%',
    condition: toggle('After Fire-Kissed Glory'),
    mods: [{ key: Stat.CritRate, value: 20 }],
  },
  {
    seq: 2, team: true, id: 'c.lupa.s2', group: Group.Sequence, source: Sequence.S2,
    text: 'Each Glory / Wolf\'s attack: team Fusion DMG +20% (max 2)',
    condition: stacks('S2 Fusion DMG stacks', 2),
    mods: [{ key: Stat.FusionDmg, value: 20 }],
  },
  {
    seq: 3, team: true, id: 'c.lupa.s3boss', group: Group.Sequence, source: Sequence.S3PackHunt,
    text: 'Against Overlord / Calamity: Fusion DMG +20% (no Fusion team needed)',
    condition: toggle('Target is Overlord / Calamity'),
    mods: [{ key: Stat.FusionDmg, value: 20 }],
  },
  {
    seq: 3, team: true, id: 'c.lupa.s3glory', group: Group.Sequence, source: Sequence.S3Glory,
    text: 'Glory: ignore 15% Fusion RES',
    mods: [{ key: Mod.ResShred, value: 15 }],
    appliesTo: { element: Element.Fusion },
  },
  {
    seq: 5, id: 'c.lupa.s5', group: Group.Sequence, source: Sequence.S5,
    text: 'After Intro Skill: Resonance Liberation DMG +15%',
    condition: toggle('After Intro Skill'),
    mods: [{ key: Stat.LiberationDmg, value: 15 }],
  },
];
