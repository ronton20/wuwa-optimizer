import { lineOf, stacks, toggle, upgrade, type Shift } from '../define';
import { Group, Mod, NegativeStatus, Stat, Tune } from '../../enums';
import { Forte, ResonanceMode, ResonanceSkill, Sequence } from './enums';
import type { ResourceName } from './resources';

// Resonance Mode - Tune Strain: these lines inflict Tune Strain - Shifting and reset Tune Strain - Interfered (Forte text)
const SHIFTS: Shift[] = [{ state: Tune.StrainShifting, mode: ResonanceMode.TuneStrain }];
const line = lineOf<ResourceName>();

// Upgrades on several lines: each line they touch lists them in `upgrades`
const UPGRADE_VOID = upgrade({
  seq: 0, id: 'c.den.void', group: Group.Self, source: Forte.VoidParticle,
  text: 'Breakdown Form Basic Attacks with Void Particle: multiplier +50%',
  condition: toggle('Holding Void Particle'),
  mods: [{ key: Mod.MultBonus, value: 50 }],
  label: 'Breakdown Form Normal Attacks',
});
const UPGRADE_S2B = upgrade({
  seq: 2, id: 'c.den.s2b', group: Group.Sequence, source: Sequence.S2,
  text: 'Banish - Breakdown Form multiplier +40%',
  mods: [{ key: Mod.MultBonus, value: 40 }],
  label: 'Banish - Breakdown Form',
});

/**
 * Denia's skill lines: every damage line of their kit, by skill. Use them by name: `ref(Skill.X)` in the machine,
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
  // Normal · Dreamweaver's Banquet
  BasicAttackStagecraftFormStage1: line('Normal', 'Basic Attack - Stagecraft Form Stage 1 DMG', {
    data: { multiplier: '32.69%', scaling: 'atk', element: 'Fusion', type: 'Basic', concerto: 1.37, energy: 0.69, gauges: { 0: 4 }, skillIcon: 'skill:1005301' },
  }),
  BasicAttackStagecraftFormStage2: line('Normal', 'Basic Attack - Stagecraft Form Stage 2 DMG', {
    data: { multiplier: '30.18%*2', scaling: 'atk', element: 'Fusion', type: 'Basic', concerto: 2.54, energy: 1.28, gauges: { 0: 8 }, skillIcon: 'skill:1005301' },
  }),
  BasicAttackStagecraftFormStage3: line('Normal', 'Basic Attack - Stagecraft Form Stage 3 DMG', {
    data: { multiplier: '25.49%*3', scaling: 'atk', element: 'Fusion', type: 'Basic', concerto: 3.21, energy: 1.62, gauges: { 0: 9 }, skillIcon: 'skill:1005301' },
    shifts: SHIFTS,
    inflicts: { status: NegativeStatus.FusionBurst, stacks: 1, mode: ResonanceMode.FusionBurst },
  }),
  BasicAttackStagecraftFormStage4: line('Normal', 'Basic Attack - Stagecraft Form Stage 4 DMG', {
    data: { multiplier: '128.00%', scaling: 'atk', element: 'Fusion', type: 'Basic', concerto: 5.37, energy: 0.69, gauges: { 0: 30 }, skillIcon: 'skill:1005301' },
    shifts: SHIFTS,
    inflicts: { status: NegativeStatus.FusionBurst, stacks: 1, mode: ResonanceMode.FusionBurst },
  }),
  HeavyAttackStagecraftForm: line('Normal', 'Heavy Attack - Stagecraft Form DMG', {
    data: { multiplier: '80.76%*2', scaling: 'atk', element: 'Fusion', type: 'Heavy', concerto: 6.78, energy: 3.4, gauges: { 0: 20 }, skillIcon: 'skill:1005301' },
  }),
  MidAirAttackStagecraftForm: line('Normal', 'Mid-air Attack - Stagecraft Form DMG', {
    data: { multiplier: '29.59%+44.38%', scaling: 'atk', element: 'Fusion', type: 'Basic', concerto: 3.1, energy: 1.55, gauges: { 0: 10 }, skillIcon: 'skill:1005301' },
  }),
  DodgeCounterStagecraftForm: line('Normal', 'Dodge Counter - Stagecraft Form DMG', {
    data: { multiplier: '49.35%*3', scaling: 'atk', element: 'Fusion', type: 'Basic', concerto: 6.21, energy: 3.12, gauges: { 0: 18 }, skillIcon: 'skill:1005301' },
  }),
  BasicAttackBreakdownFormStage1: line('Normal', 'Basic Attack - Breakdown Form Stage 1 DMG', {
    data: { multiplier: '36.51%', scaling: 'atk', element: 'Fusion', type: 'Basic', concerto: 1.53, energy: 0.77, gauges: { 2: 3 }, skillIcon: 'skill:1005301' },
    spends: { VoidParticle: 25 }, // estimate (see resources.ts)
    upgrades: [
      UPGRADE_VOID,
    ],
  }),
  BasicAttackBreakdownFormStage2: line('Normal', 'Basic Attack - Breakdown Form Stage 2 DMG', {
    data: { multiplier: '37.51%+14.07%*4', scaling: 'atk', element: 'Fusion', type: 'Basic', concerto: 3.94, energy: 1.99, gauges: { 2: 12 }, skillIcon: 'skill:1005301' },
    spends: { VoidParticle: 25 }, // estimate
    upgrades: [
      UPGRADE_VOID,
    ],
  }),
  BasicAttackBreakdownFormStage3: line('Normal', 'Basic Attack - Breakdown Form Stage 3 DMG', {
    data: { multiplier: '62.39%', scaling: 'atk', element: 'Fusion', type: 'Basic', concerto: 2.62, energy: 1.31, gauges: { 2: 6 }, skillIcon: 'skill:1005301' },
    shifts: SHIFTS,
    inflicts: { status: NegativeStatus.FusionBurst, stacks: 1, mode: ResonanceMode.FusionBurst },
    spends: { VoidParticle: 25 }, // estimate
    upgrades: [
      UPGRADE_VOID,
    ],
  }),
  BasicAttackBreakdownFormStage4: line('Normal', 'Basic Attack - Breakdown Form Stage 4 DMG', {
    data: { multiplier: '35.54%+82.92%', scaling: 'atk', element: 'Fusion', type: 'Basic', concerto: 4.97, energy: 2.49, gauges: { 2: 11 }, skillIcon: 'skill:1005301' },
    shifts: SHIFTS,
    inflicts: { status: NegativeStatus.FusionBurst, stacks: 1, mode: ResonanceMode.FusionBurst },
    spends: { VoidParticle: 25 }, // estimate
    upgrades: [
      UPGRADE_VOID,
    ],
  }),
  HeavyAttackBreakdownForm: line('Normal', 'Heavy Attack - Breakdown Form DMG', {
    data: { multiplier: '137.06%', scaling: 'atk', element: 'Fusion', type: 'Heavy', concerto: 5.75, energy: 2.88, gauges: { 2: 13 }, skillIcon: 'skill:1005301' },
    upgrades: [
      UPGRADE_VOID,
    ],
  }),
  MidAirAttackBreakdownFormStage1: line('Normal', 'Mid-air Attack - Breakdown Form Stage 1 DMG', {
    data: { multiplier: '36.51%', scaling: 'atk', element: 'Fusion', type: 'Basic', concerto: 1.53, energy: 0.77, gauges: { 2: 3 }, skillIcon: 'skill:1005301' },
    upgrades: [
      UPGRADE_VOID,
    ],
  }),
  MidAirAttackBreakdownFormStage2: line('Normal', 'Mid-air Attack - Breakdown Form Stage 2 DMG', {
    data: { multiplier: '37.51%+14.07%*4', scaling: 'atk', element: 'Fusion', type: 'Basic', concerto: 3.94, energy: 1.99, gauges: { 2: 12 }, skillIcon: 'skill:1005301' },
    upgrades: [
      UPGRADE_VOID,
    ],
  }),
  MidAirAttackBreakdownFormStage3: line('Normal', 'Mid-air Attack - Breakdown Form Stage 3 DMG', {
    data: { multiplier: '62.39%', scaling: 'atk', element: 'Fusion', type: 'Basic', concerto: 2.62, energy: 1.31, gauges: { 2: 6 }, skillIcon: 'skill:1005301' },
    shifts: SHIFTS,
    inflicts: { status: NegativeStatus.FusionBurst, stacks: 1, mode: ResonanceMode.FusionBurst },
    upgrades: [
      UPGRADE_VOID,
    ],
  }),
  MidAirAttackBreakdownFormStage4: line('Normal', 'Mid-air Attack - Breakdown Form Stage 4 DMG', {
    data: { multiplier: '35.54%+82.92%', scaling: 'atk', element: 'Fusion', type: 'Basic', concerto: 4.97, energy: 2.49, gauges: { 2: 11 }, skillIcon: 'skill:1005301' },
    shifts: SHIFTS,
    inflicts: { status: NegativeStatus.FusionBurst, stacks: 1, mode: ResonanceMode.FusionBurst },
    upgrades: [
      UPGRADE_VOID,
    ],
  }),
  MidAirHeavyAttackBreakdownForm: line('Normal', 'Mid-air Heavy Attack - Breakdown Form DMG', {
    data: { multiplier: '29.59%+44.38%', scaling: 'atk', element: 'Fusion', type: 'Basic', concerto: 3.1, energy: 1.55, gauges: { 0: 10 }, skillIcon: 'skill:1005301' },
    upgrades: [
      UPGRADE_VOID,
    ],
  }),
  DodgeCounterBreakdownForm: line('Normal', 'Dodge Counter - Breakdown Form DMG', {
    data: { multiplier: '108.08%', scaling: 'atk', element: 'Fusion', type: 'Basic', concerto: 4.53, energy: 2.27, gauges: { 2: 10 }, skillIcon: 'skill:1005301' },
    upgrades: [
      UPGRADE_VOID,
    ],
  }),
  // Skill · Bubbles and Baits
  PhantomBubbleStagecraftForm: line('Skill', 'Phantom Bubble - Stagecraft Form DMG', {
    data: { multiplier: '17.42%*3+52.25%', scaling: 'atk', element: 'Fusion', type: 'Skill', concerto: 24.4, energy: 0.22, skillIcon: 'skill:1005302' },
    gains: { VoidParticle: 25 },
  }),
  BeckonBreakdownForm: line('Skill', 'Beckon - Breakdown Form DMG', {
    data: { multiplier: '31.10%+14.52%*5', scaling: 'atk', element: 'Fusion', type: 'Skill', concerto: 4.36, energy: 2.21, gauges: { 2: 13 }, skillIcon: 'skill:1005302' },
  }),
  BanishBreakdownFormStage1: line('Skill', 'Banish - Breakdown Form Stage 1 DMG', {
    data: { multiplier: '34.68%*3', scaling: 'atk', element: 'Fusion', type: 'Liberation', concerto: 4.38, energy: 2.19, skillIcon: 'skill:1005302' },
    upgrades: [
      UPGRADE_S2B,
    ],
  }),
  BanishBreakdownFormStage2: line('Skill', 'Banish - Breakdown Form Stage 2 DMG', {
    data: { multiplier: '112.01%', scaling: 'atk', element: 'Fusion', type: 'Liberation', concerto: 14.7, energy: 2.35, skillIcon: 'skill:1005302' },
    gains: { ConformalCharge: 40 },
    // consumes all Dark Cores (+150% multiplier each: buffs.ts c.den.cores)
    upgrades: [
      {
        seq: 0, id: 'c.den.cores', group: Group.Self, source: ResonanceSkill.BanishBreakdownForm,
        text: 'Banish Stage 2: multiplier +150% per Dark Core consumed (game data: 1 Dark Core = 2.5 × 112.01%)',
        condition: stacks('Dark Cores consumed', 3, { start: 2 }),
        mods: [{ key: Mod.MultBonus, value: 150 }],
        label: 'Banish - Breakdown Form Stage 2',
      },
      UPGRADE_S2B,
    ],
  }),
  // Liberation · Final Act
  FinalActStagecraftForm: line('Liberation', 'Final Act - Stagecraft Form DMG', {
    data: { multiplier: '397.62%', scaling: 'atk', element: 'Fusion', type: 'Liberation', skillIcon: 'skill:1005303' },
    shifts: SHIFTS,
    inflicts: { status: NegativeStatus.FusionBurst, stacks: 2, mode: ResonanceMode.FusionBurst },
    upgrades: [
      {
        seq: 5, id: 'c.den.s5', group: Group.Sequence, source: Sequence.S5,
        text: 'Final Act - Stagecraft Form DMG +100%',
        mods: [{ key: Stat.AllDmg, value: 100 }],
        label: 'Final Act - Stagecraft Form',
      },
    ],
  }),
  FinalActBreakdownForm: line('Liberation', 'Final Act - Breakdown Form DMG', {
    data: { multiplier: '198.81%*4', scaling: 'atk', element: 'Fusion', type: 'Liberation', energy: 30, skillIcon: 'skill:1005303' },
    shifts: SHIFTS,
    inflicts: { status: NegativeStatus.FusionBurst, stacks: 2, mode: ResonanceMode.FusionBurst },
    spends: { ConformalCharge: 100 }, // needs it full; also consumes all Void Particle
    changes: [{ seq: 3, source: Sequence.S3, concerto: 30 }],
    upgrades: [
      {
        seq: 3, id: 'c.den.s3', group: Group.Sequence, source: Sequence.S3,
        text: 'Final Act - Breakdown Form multiplier +80%',
        mods: [{ key: Mod.MultBonus, value: 80 }],
        label: 'Final Act - Breakdown Form',
      },
    ],
  }),
  // Intro · Formal Greetings
  ItsBeenAWhile: line('Intro', "It's Been A While! DMG", {
    data: { multiplier: '104.62%', scaling: 'atk', element: 'Fusion', type: 'Intro', energy: 10, skillIcon: 'skill:1005306' },
    shifts: SHIFTS,
    inflicts: { status: NegativeStatus.FusionBurst, stacks: 2, mode: ResonanceMode.FusionBurst },
    gains: { VoidParticle: 25, DarkCore: 1 },
  }),
  KnockKnock: line('Intro', 'Knock Knock DMG', {
    data: { multiplier: '51.74%*3', scaling: 'atk', element: 'Fusion', type: 'Intro', energy: 10.02, skillIcon: 'skill:1005306' },
    shifts: SHIFTS,
    inflicts: { status: NegativeStatus.FusionBurst, stacks: 2, mode: ResonanceMode.FusionBurst },
    gains: { VoidParticle: 25, DarkCore: 1 },
  }),
  // Forte · "Flawless"
  ErosionFieldPerTick: line('Forte', 'Erosion Field DMG per tick', {
    data: { multiplier: '136.33%', scaling: 'atk', element: 'Fusion', type: 'Liberation', skillIcon: 'skill:1005307' },
    shifts: SHIFTS,
    inflicts: { status: NegativeStatus.FusionBurst, stacks: 2, mode: ResonanceMode.FusionBurst },
  }),
};
