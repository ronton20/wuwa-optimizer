import { lineOf, stacks, upgrade } from '../define';
import { Group, Mod, NegativeStatus, Stat } from '../../enums';
import { Forte, ResonanceMode, Sequence, When } from './enums';
import type { ResourceName } from './resources';

const line = lineOf<ResourceName>();

// Upgrades on several lines: each line they touch lists them in `upgrades`
const UPGRADE_FORTE = upgrade({
  seq: 0, id: 'c.tpl.forte', group: Group.Self, mode: ResonanceMode.OptionA, source: Forte.TemplateForte,
  text: 'Each Template stack: Heavy Attack - Template / Template Strike multiplier +10%',
  condition: stacks('Template stacks', 3),
  mods: [{ key: Mod.MultBonus, value: 10 }],
  label: 'Heavy Attack - Template and Template Strike',
});

/**
 * Template's skill lines: every damage line of their kit, by skill. Use them by name: `ref(Skill.X)` in the machine,
 * `appliesTo: { rows: [Skill.X] }` in a buff. For a real Resonator `npm run new-resonator` writes this file from the
 * game data, one line per damage row; you add the rest.
 *   data      the game data's numbers for the line: generated (npm run data:build refreshes it and keeps the rest).
 *             A test fails if it differs from the data; fix a wrong number in scripts/data/build.ts, not here.
 *   gains     resources its hits give on top of the data's gauges; spends: resources it costs (resources.ts)
 *   concerto  / energy: what the kit text gives when it's cast, on top of the data's per-hit Concerto / Energy
 *   inflicts  Negative Status stacks it inflicts (`mode`: only in that Resonance Mode)
 *   changes   what changes those numbers: from a sequence (`seq`) or in a situation (`when`: When.X), with its source
 *   upgrades  buffs for this line alone (its multiplier / Crit. DMG from a sequence or inherent); shared ones above
 *   seconds   how long the move it starts takes, measured from a recording (skill model-character-timings)
 *   icon      its in-combat button icon (public/img hud:<character id>:<icon>)
 * Only behaviour stays in the machine (what a button does, chains, forms); every number is here or in resources.ts.
 */
export const Skill = {
  // Normal · Template Normal Attack
  BasicAttackStage1: line('Normal', 'Basic Attack Stage 1 DMG', {
    data: { multiplier: '40.00%', scaling: 'atk', element: 'Aero', type: 'Basic', concerto: 2, energy: 1, gauges: { 0: 20 }, skillIcon: 'skill:0' },
    seconds: 0.6, // training room, first frame to idle
  }),
  BasicAttackStage2: line('Normal', 'Basic Attack Stage 2 DMG', {
    data: { multiplier: '20.00%*2', scaling: 'atk', element: 'Aero', type: 'Basic', concerto: 2, energy: 1, gauges: { 0: 20 }, skillIcon: 'skill:0' },
  }),
  BasicAttackStage3: line('Normal', 'Basic Attack Stage 3 DMG', {
    data: { multiplier: '60.00%', scaling: 'atk', element: 'Aero', type: 'Basic', concerto: 3, energy: 1, gauges: { 0: 30 }, skillIcon: 'skill:0' },
    // a situation the machine tracks (When in enums.ts): "after her Skill, Stage 3 restores 20 more Template Charge"
    changes: [{ when: When.AfterSkill, source: Forte.TemplateForte, gains: { TemplateCharge: 20 } }],
  }),
  BasicAttackStage4: line('Normal', 'Basic Attack Stage 4 DMG', {
    data: { multiplier: '90.00%', scaling: 'atk', element: 'Aero', type: 'Basic', concerto: 4, energy: 2, gauges: { 0: 30 }, skillIcon: 'skill:0' },
    inflicts: { status: NegativeStatus.AeroErosion, stacks: 1 },
  }),
  HeavyAttack: line('Normal', 'Heavy Attack DMG', {
    data: { multiplier: '80.00%', scaling: 'atk', element: 'Aero', type: 'Heavy', concerto: 3, energy: 2, skillIcon: 'skill:0' },
    gains: { TemplateStacks: 1 },
  }),
  MidAirAttack: line('Normal', 'Mid-air Attack DMG', {
    data: { multiplier: '70.00%', scaling: 'atk', element: 'Aero', type: 'Basic', concerto: 2, energy: 1, skillIcon: 'skill:0' },
  }),
  // Skill · Template Skill
  TemplateSkill: line('Skill', 'Skill DMG', {
    data: { multiplier: '150.00%', scaling: 'atk', element: 'Aero', type: 'Skill', concerto: 6, energy: 3, skillIcon: 'skill:1' },
    gains: { TemplateCharge: 25 }, // "restores 25 Template Charge" (the data has no gauge for it)
    // from a sequence on: added to the line's numbers (the machine reads them already resolved)
    changes: [{ seq: 3, source: Sequence.S3, gains: { TemplateCharge: 25 }, concerto: 10 }],
    icon: 'B1',
  }),
  TemplateCounter: line('Skill', 'Template Counter DMG', {
    data: { multiplier: '200.00%', scaling: 'atk', element: 'Aero', type: 'Skill', concerto: 8, energy: 4, skillIcon: 'skill:1' },
    gains: { TemplateCharge: 25 },
  }),
  // Liberation · Template Liberation
  TemplateLiberation: line('Liberation', 'Skill DMG', {
    data: { multiplier: '500.00%', scaling: 'atk', element: 'Aero', type: 'Liberation', skillIcon: 'skill:2' },
    inflicts: { status: NegativeStatus.AeroErosion, stacks: 0, mode: ResonanceMode.OptionA },
    changes: [{ seq: 3, source: Sequence.S3, inflicts: { stacks: 2 } }],
    // a buff for this line alone: its own multiplier / Crit. DMG from a sequence or inherent
    upgrades: [
      {
        seq: 5, id: 'c.tpl.s5', group: Group.Sequence, source: Sequence.S5,
        text: 'Template Liberation Crit. DMG +100%',
        mods: [{ key: Stat.CritDmg, value: 100 }],
        label: 'Template Liberation',
      },
    ],
  }),
  // Intro · Template Intro
  TemplateIntro: line('Intro', 'Skill DMG', {
    data: { multiplier: '100.00%', scaling: 'atk', element: 'Aero', type: 'Intro', energy: 10, skillIcon: 'skill:3' },
    concerto: 10, // "restores 10 Concerto" (text, not the data)
  }),
  // Forte · Template Forte
  HeavyAttackTemplate: line('Forte', 'Heavy Attack - Template DMG', {
    data: { multiplier: '300.00%', scaling: 'atk', element: 'Aero', type: 'Heavy', concerto: 10, energy: 5, skillIcon: 'skill:4' },
    spends: { TemplateCharge: 100 }, // needs it full
    inflicts: { status: NegativeStatus.AeroErosion, stacks: 1 },
    icon: 'A2',
    upgrades: [UPGRADE_FORTE],
  }),
  TemplateStrike: line('Forte', 'Template Strike DMG', {
    data: { multiplier: '120.00%', scaling: 'atk', element: 'Aero', type: 'Basic', skillIcon: 'skill:4' },
    upgrades: [UPGRADE_FORTE],
  }),
};
