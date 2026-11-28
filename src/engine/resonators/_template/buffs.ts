import type { KitEffect } from '../types';
import { toggle } from '../define';
import { Group, Stat } from '../../enums';
import { Inherent, Sequence } from './enums';

/**
 * Template's own general buffs: ones that reach all their hits (Crit. DMG, ATK, an element's DMG) or the whole team
 * (`team: true`). A buff for one skill line (its multiplier, its Crit. DMG) goes on the line instead: skills.ts
 * `upgrades`. Numbers come from the game text at max level. Edit a value here and the Buffs tab, damage and rotations
 * follow.
 *
 *   id         permanent key: saved builds store this buff's toggle / stacks under it, so never rename one.
 *              'c.<short name>.<what>'. Another buff can share its toggle with `key: '<that id>'`.
 *   seq        the sequence that unlocks it (0 = base kit); maxSeq: a later one replaces it
 *   group      Group.Self (inherent, Forte, skills) or Group.Sequence
 *   source     where it comes from: Sequence.S2, Inherent.X, Forte.X… (enums.ts)
 *   text       what it does, as the Buffs tab shows it
 *   condition  toggle('…') / stacks('…', max) (define.ts); none = always on
 *   mods       { key: Stat.X } for stats; { key: Mod.Amplify | Mod.MultBonus | Mod.ResShred } for the damage formula
 *   appliesTo  which hits, when not all: element, dmgTypes, statuses (enums)
 */
export const buffs: KitEffect[] = [
  {
    seq: 0, id: 'c.tpl.inherent', group: Group.Self, source: Inherent.TemplateInherent,
    text: 'After Resonance Skill: ATK +20%',
    condition: toggle('After Resonance Skill'),
    mods: [{ key: Stat.AtkPct, value: 20 }],
  },
  {
    seq: 2, team: true, id: 'c.tpl.s2', group: Group.Sequence, source: Sequence.S2,
    text: 'After Intro Skill: team Aero DMG +15%',
    condition: toggle('After Intro Skill'),
    mods: [{ key: Stat.AeroDmg, value: 15 }],
  },
];
