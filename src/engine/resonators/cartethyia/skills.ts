import { lineOf, stacks, upgrade } from '../define';
import { Group, Mod, NegativeStatus, Stat } from '../../enums';
import { Liberation, Sequence } from './enums';
import type { ResourceName } from './resources';

const line = lineOf<ResourceName>();

// Blade of Howling Squall Amplifies its own DMG by 20% per Aero Erosion stack, up to 5. At S6 it keeps the stacks
// and still gets the full bonus (confirmed in game).
export const bladeAmplify = [0, 20, 40, 60, 80, 100];
// Upgrades on several lines: each line they touch lists them in `upgrades`
const UPGRADE_S1 = upgrade({
  seq: 1, id: 'c.carte.s1', group: Group.Sequence, source: Sequence.S1,
  text: 'Fleurdelys Crit. DMG +25% per Conviction milestone',
  condition: stacks('Conviction milestones', 4),
  mods: [{ key: Stat.CritDmg, value: 25 }],
  label: 'Forte Circuit',
});
const UPGRADE_S2 = upgrade({
  seq: 2, id: 'c.carte.s2', group: Group.Sequence, source: Sequence.S2,
  text: 'Basic / Heavy / Dodge multipliers +50%',
  mods: [{ key: Mod.MultBonus, value: 50 }],
  label: 'Cartethyia\'s Basic / Heavy / Dodge Counter',
});
const UPGRADE_S2B = upgrade({
  seq: 2, id: 'c.carte.s2b', group: Group.Sequence, source: Sequence.S2,
  text: 'Mid-air Attack multiplier +200%',
  mods: [{ key: Mod.MultBonus, value: 200 }],
  label: 'Cartethyia\'s Mid-air Attack',
});
const UPGRADE_S2C = upgrade({
  seq: 2, id: 'c.carte.s2c', group: Group.Sequence, source: Sequence.S2,
  text: 'Intro Skill multiplier +50%',
  mods: [{ key: Mod.MultBonus, value: 50 }],
  label: 'Intro Skill',
});
const UPGRADE_S6 = upgrade({
  seq: 6, id: 'c.carte.s6', group: Group.Sequence, source: Sequence.S6,
  text: 'Targets take 40% more DMG from Fleurdelys',
  mods: [{ key: Mod.Amplify, value: 40 }],
  label: 'Forte Circuit / Resonance Liberation',
});

/**
 * Cartethyia's skill lines: every damage line of their kit, by skill. Use them by name: `ref(Skill.X)` in the machine,
 * `appliesTo: { rows: [Skill.X] }` in a buff.
 *   data      the game data's numbers for the line: generated (npm run data:build refreshes it and keeps the rest).
 *             A test fails if it differs from the data; fix a wrong number in scripts/data/build.ts, not here.
 *   gains     resources its hits give on top of the data's gauges; spends: resources it costs (resources.ts)
 *   inflicts  Negative Status stacks it inflicts
 *   changes   what changes those numbers: from a sequence (`seq`) or in a situation (`when`: When.X), with its source
 *   upgrades  buffs for this line alone (its multiplier / Crit. DMG from a sequence or inherent); shared ones above
 *   seconds   how long the move it starts takes, measured from a recording
 *   icon      its in-combat button icon
 */
export const Skill = {
  // Normal · Sword to Carve My Forms
  Stage1: line('Normal', 'Stage 1 DMG', {
    data: { multiplier: '4.78%', scaling: 'hp', element: 'Aero', type: 'Basic', concerto: 0.98, energy: 0.7, skillIcon: 'skill:1003501' },
    seconds: 0.62, // ToA: her Basic 1-4 + Heavy took 3.66 s
    upgrades: [
      UPGRADE_S2,
    ],
  }),
  Stage2: line('Normal', 'Stage 2 DMG', {
    data: { multiplier: '3.94%+3.94%+5.25%', scaling: 'hp', element: 'Aero', type: 'Basic', concerto: 2.7, energy: 1.93, skillIcon: 'skill:1003501' },
    seconds: 0.62,
    upgrades: [
      UPGRADE_S2,
    ],
  }),
  Stage3: line('Normal', 'Stage 3 DMG', {
    data: { multiplier: '4.28%+4.28%+4.28%+4.28%', scaling: 'hp', element: 'Aero', type: 'Basic', concerto: 3.52, energy: 2.52, skillIcon: 'skill:1003501' },
    seconds: 0.62,
    upgrades: [
      UPGRADE_S2,
    ],
  }),
  Stage4: line('Normal', 'Stage 4 DMG', {
    data: { multiplier: '2.52%*3+7.54%', scaling: 'hp', element: 'Aero', type: 'Basic', concerto: 3.11, energy: 2.22, skillIcon: 'skill:1003501' },
    inflicts: { status: NegativeStatus.AeroErosion, stacks: 1 },
    gains: { SwordOfDivinity: 1 }, // summons Sword of Divinity's Shadow
    seconds: 0.62,
    upgrades: [
      UPGRADE_S2,
    ],
  }),
  NormalDodgeCounter: line('Normal', 'Dodge Counter DMG', {
    data: { multiplier: '6.85%+6.85%+6.85%+6.85%', scaling: 'hp', element: 'Aero', type: 'Basic', concerto: 5.64, energy: 2.52, skillIcon: 'skill:1003501' },
    upgrades: [
      UPGRADE_S2,
    ],
  }),
  NormalHeavyAttack: line('Normal', 'Heavy Attack DMG', {
    data: { multiplier: '2.08%*3+6.24%', scaling: 'hp', element: 'Aero', type: 'Basic', concerto: 3.52, energy: 2.51, skillIcon: 'skill:1003501' },
    gains: { SwordOfDiscord: 1 },
    seconds: 1.2,
    upgrades: [
      UPGRADE_S2,
    ],
  }),
  MidAirAttack: line('Normal', 'Mid-air Attack', {
    data: { multiplier: '5.65%', scaling: 'hp', element: 'Aero', type: 'Basic', concerto: 1.86, energy: 1.33, skillIcon: 'skill:1003501' },
    seconds: 1.0,
    upgrades: [
      UPGRADE_S2B,
    ],
  }),
  MidAirAttack1SwordShadowRecalled: line('Normal', 'Mid-air Attack 1 Sword Shadow Recalled', {
    data: { multiplier: '5.65%', scaling: 'hp', element: 'Aero', type: 'Basic', concerto: 1.86, energy: 1.33, skillIcon: 'skill:1003501' },
    seconds: 1.0,
    upgrades: [
      UPGRADE_S2B,
    ],
  }),
  MidAirAttack2SwordShadowsRecalled: line('Normal', 'Mid-air Attack 2 Sword Shadows Recalled', {
    data: { multiplier: '3.30%*3', scaling: 'hp', element: 'Aero', type: 'Basic', concerto: 1.86, energy: 1.35, skillIcon: 'skill:1003501' },
    seconds: 1.0,
    upgrades: [
      UPGRADE_S2B,
    ],
  }),
  MidAirAttack3SwordShadowsRecalled: line('Normal', 'Mid-air Attack 3 Sword Shadows Recalled', {
    data: { multiplier: '11.29%*3', scaling: 'hp', element: 'Aero', type: 'Basic', concerto: 1.86, energy: 1.35, skillIcon: 'skill:1003501' },
    seconds: 1.0,
    upgrades: [
      UPGRADE_S2B,
    ],
  }),
  // Skill · Sword to Bear Their Names
  SwordToBearTheirNames: line('Skill', 'Skill DMG', {
    data: { multiplier: '6.89%*3+8.86%', scaling: 'hp', element: 'Aero', type: 'Basic', energy: 16.28, skillIcon: 'skill:1003502' },
    inflicts: { status: NegativeStatus.AeroErosion, stacks: 2 },
    gains: { SwordOfVirtue: 1 },
    seconds: 1.1, // ToA: Resonance Skill → Liberation press, 2.08 s for Skill + plunge
  }),
  // Liberation · A Knight's Heartfelt Prayers
  BladeOfHowlingSquall: line('Liberation', 'Blade of Howling Squall DMG', {
    data: { multiplier: '13.12%*7', scaling: 'hp', element: 'Aero', type: 'Liberation', skillIcon: 'skill:1003503' },
    spends: { Conviction: 120 },
    upgrades: [
      {
        seq: 0, id: 'c.carte.blade', group: Group.Self, source: Liberation.BladeOfHowlingSquall,
        text: 'Blade of Howling Squall: +20% Amplified DMG per Aero Erosion stack on the target (max 5)',
        condition: stacks('Aero Erosion stacks', 6, { key: 'c.carte.imprint' }),
        mods: [{ key: Mod.Amplify, value: 0, byStacks: bladeAmplify }],
        label: 'Blade of Howling Squall',
      },
      {
        seq: 3, id: 'c.carte.s3', group: Group.Sequence, source: Sequence.S3,
        text: 'Blade of Howling Squall multiplier +100%',
        mods: [{ key: Mod.MultBonus, value: 100 }],
        label: 'Blade of Howling Squall',
      },
      UPGRADE_S6,
    ],
  }),
  // Intro · Sword to Mark Tide's Trace
  SwordToMarkTidesTrace: line('Intro', "Sword to Mark Tide's Trace DMG", {
    data: { multiplier: '2.08%*3+6.24%', scaling: 'hp', element: 'Aero', type: 'Intro', energy: 10.01, skillIcon: 'skill:1003506' },
    inflicts: { status: NegativeStatus.AeroErosion, stacks: 2 },
    gains: { SwordOfDiscord: 1 },
    upgrades: [
      UPGRADE_S2C,
    ],
  }),
  SwordToCallForFreedom: line('Intro', 'Sword to Call for Freedom DMG', {
    data: { multiplier: '4.28%+9.97%', scaling: 'hp', element: 'Aero', type: 'Intro', energy: 1.76, skillIcon: 'skill:1003506' },
    gains: { Conviction: 10 }, // estimate (not in that clip)
    upgrades: [
      UPGRADE_S2C,
    ],
  }),
  // Forte · Tempest
  BasicAttackStage1: line('Forte', 'Basic Attack Stage 1 DMG', {
    data: { multiplier: '6.49%', scaling: 'hp', element: 'Aero', type: 'Basic', concerto: 1.05, energy: 0.75, skillIcon: 'skill:1003507' },
    gains: { Conviction: 10 }, // estimate (not in that clip)
    upgrades: [
      UPGRADE_S1,
      UPGRADE_S6,
    ],
  }),
  BasicAttackStage2: line('Forte', 'Basic Attack Stage 2 DMG', {
    data: { multiplier: '3.63%+1.82%+1.82%+1.82%', scaling: 'hp', element: 'Aero', type: 'Basic', concerto: 2.69, energy: 1.94, skillIcon: 'skill:1003507' },
    gains: { Conviction: 10 }, // estimate (not in that clip)
    upgrades: [
      UPGRADE_S1,
      UPGRADE_S6,
    ],
  }),
  BasicAttackStage3: line('Forte', 'Basic Attack Stage 3 DMG', {
    data: { multiplier: '2.13%+2.13%+2.13%+4.26%', scaling: 'hp', element: 'Aero', type: 'Basic', concerto: 3.15, energy: 2.25, skillIcon: 'skill:1003507' },
    gains: { Conviction: 10 },
    seconds: 0.9,
    upgrades: [
      UPGRADE_S1,
      UPGRADE_S6,
    ],
  }),
  BasicAttackStage4: line('Forte', 'Basic Attack Stage 4 DMG', {
    data: { multiplier: '2.74%*5', scaling: 'hp', element: 'Aero', type: 'Basic', concerto: 3.15, energy: 2.25, skillIcon: 'skill:1003507' },
    gains: { Conviction: 8 },
    seconds: 0.9,
    upgrades: [
      UPGRADE_S1,
      UPGRADE_S6,
    ],
  }),
  BasicAttackStage5: line('Forte', 'Basic Attack Stage 5 DMG', {
    data: { multiplier: '7.20%+28.80%', scaling: 'hp', element: 'Aero', type: 'Basic', concerto: 2.78, energy: 1.99, skillIcon: 'skill:1003507' },
    inflicts: { status: NegativeStatus.AeroErosion, stacks: 0 },
    changes: [{ seq: 3, source: Sequence.S3, inflicts: { stacks: 2 } }],
    gains: { Conviction: 10 },
    seconds: 1.0,
    upgrades: [
      UPGRADE_S1,
      UPGRADE_S6,
    ],
  }),
  ForteDodgeCounter: line('Forte', 'Dodge Counter DMG', {
    data: { multiplier: '3.20%+3.20%+3.20%+6.39%', scaling: 'hp', element: 'Aero', type: 'Basic', concerto: 3.15, energy: 2.25, skillIcon: 'skill:1003507' },
    upgrades: [
      UPGRADE_S1,
      UPGRADE_S6,
    ],
  }),
  UpwardCut: line('Forte', 'Upward Cut DMG', {
    data: { multiplier: '4.54%*2', scaling: 'hp', element: 'Aero', type: 'Basic', concerto: 2.12, energy: 1.52, skillIcon: 'skill:1003507' },
    upgrades: [
      UPGRADE_S1,
      UPGRADE_S6,
    ],
  }),
  ForteHeavyAttack: line('Forte', 'Heavy Attack DMG', {
    data: { multiplier: '4.28%+9.97%', scaling: 'hp', element: 'Aero', type: 'Basic', concerto: 2.46, energy: 1.76, skillIcon: 'skill:1003507' },
    gains: { Conviction: 10 },
    seconds: 0.6,
    upgrades: [
      UPGRADE_S1,
      UPGRADE_S6,
    ],
  }),
  EnhancedHeavyAttack: line('Forte', 'Enhanced Heavy Attack DMG', {
    data: { multiplier: '7.78%*2+3.89%', scaling: 'hp', element: 'Aero', type: 'Basic', concerto: 3.38, energy: 2.4, skillIcon: 'skill:1003507' },
    inflicts: { status: NegativeStatus.AeroErosion, stacks: 0 },
    changes: [{ seq: 3, source: Sequence.S3, inflicts: { stacks: 2 } }],
    gains: { Conviction: 21 }, // full at 120
    seconds: 1.7,
    upgrades: [
      UPGRADE_S1,
      UPGRADE_S6,
    ],
  }),
  MidAirAttack1: line('Forte', 'Mid-air Attack 1 DMG', {
    data: { multiplier: '2.99%+2.99%+3.08%', scaling: 'hp', element: 'Aero', type: 'Basic', concerto: 2.81, energy: 2, skillIcon: 'skill:1003507' },
    gains: { Conviction: 10 },
    seconds: 0.85, // ToA: Echo → May Tempest, 2.8 s for Echo, jump, Mid-air 1, 2
    upgrades: [
      UPGRADE_S1,
      UPGRADE_S6,
    ],
  }),
  MidAirAttack2: line('Forte', 'Mid-air Attack 2 DMG', {
    data: { multiplier: '7.39%+7.39%+14.77%', scaling: 'hp', element: 'Aero', type: 'Basic', concerto: 2.88, energy: 2.07, skillIcon: 'skill:1003507' },
    inflicts: { status: NegativeStatus.AeroErosion, stacks: 0 },
    changes: [{ seq: 3, source: Sequence.S3, inflicts: { stacks: 2 } }],
    gains: { Conviction: 10 },
    seconds: 0.85,
    upgrades: [
      UPGRADE_S1,
      UPGRADE_S6,
    ],
  }),
  MidAirAttack3: line('Forte', 'Mid-air Attack 3 DMG', {
    data: { multiplier: '2.20%', scaling: 'hp', element: 'Aero', type: 'Basic', concerto: 0.67, energy: 0.48, skillIcon: 'skill:1003507' },
    upgrades: [
      UPGRADE_S1,
      UPGRADE_S6,
    ],
  }),
  SwordToAnswerWavesCall: line('Forte', "Sword to Answer Waves' Call DMG", {
    data: { multiplier: '1.86%*4+17.36%', scaling: 'hp', element: 'Aero', type: 'Skill', energy: 2.33, skillIcon: 'skill:1003507' },
    gains: { Conviction: 27 }, // its field keeps ticking
    seconds: 0.15, // cancelled into the Echo right away
    upgrades: [
      UPGRADE_S1,
      UPGRADE_S6,
    ],
  }),
  MayTempestBreakTheTides: line('Forte', 'May Tempest Break the Tides DMG', {
    data: { multiplier: '1.86%*2+7.03%*3', scaling: 'hp', element: 'Aero', type: 'Skill', energy: 7.86, skillIcon: 'skill:1003507' },
    inflicts: { status: NegativeStatus.AeroErosion, stacks: 0 },
    changes: [{ seq: 3, source: Sequence.S3, inflicts: { stacks: 2 } }],
    gains: { Conviction: 14 },
    seconds: 1.6, // ToA: May Tempest → finisher, 6.7 s, split where her Conviction ring stepped up
    upgrades: [
      UPGRADE_S1,
      UPGRADE_S6,
    ],
  }),
};
