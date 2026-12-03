import { lineOf, stacks, upgrade, type Shift } from '../define';
import { Group, Mod, Stat, Tune } from '../../enums';
import { ResonanceMode, Sequence } from './enums';
import type { ResourceName } from './resources';

const line = lineOf<ResourceName>();
// Photochromic Flux (these lines' hits): Tune Rupture or Tune Strain - Shifting by her Resonance Mode, 25s
const FLUX: Shift[] = [{ state: Tune.RuptureShifting, mode: ResonanceMode.TuneRupture }, { state: Tune.StrainShifting, mode: ResonanceMode.TuneStrain }];

// Upgrades on several lines: each line they touch lists them in `upgrades`
const UPGRADE_S1 = upgrade({
  seq: 1, id: 'c.lyn.s1', group: Group.Sequence, source: Sequence.S1,
  text: 'Polychrome Leap multiplier +120%',
  mods: [{ key: Mod.MultBonus, value: 120 }],
  label: 'Polychrome Leap',
});
const UPGRADE_S3 = upgrade({
  seq: 3, id: 'c.lyn.s3', group: Group.Sequence, source: Sequence.S3,
  text: 'Visual Impact / Iridescent Splash multipliers +90%',
  mods: [{ key: Mod.MultBonus, value: 90 }],
  label: 'Visual Impact and Iridescent Splash',
});
const UPGRADE_S6 = upgrade({
  seq: 6, id: 'c.lyn.s6', group: Group.Sequence, source: Sequence.S6ColorOfSoul,
  text: 'Each stack: Visual Impact / Iridescent Splash deal 30% more DMG (max 3)',
  condition: stacks('Color of Soul stacks', 3),
  mods: [{ key: Mod.Amplify, value: 30 }],
  label: 'Visual Impact and Iridescent Splash',
});

/**
 * Lynae's skill lines: every damage line of their kit, by skill. Use them by name: `ref(Skill.X)` in the machine,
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
  // Normal · Chroma Drift
  BasicAttackStage1: line('Normal', 'Basic Attack Stage 1 DMG', {
    data: { multiplier: '86.19%', scaling: 'atk', element: 'Spectro', type: 'Basic', concerto: 4.59, energy: 1.28, skillIcon: 'skill:1004501' },
    gains: { Overflow: 30 }, // estimate (Optical Sampling Stage; no number in the text or data)
  }),
  BasicAttackStage2: line('Normal', 'Basic Attack Stage 2 DMG', {
    data: { multiplier: '52.39%+52.39%+52.39%', scaling: 'atk', element: 'Spectro', type: 'Basic', concerto: 8.37, energy: 2.34, skillIcon: 'skill:1004501' },
    gains: { Overflow: 30 }, // estimate (Optical Sampling Stage; no number in the text or data)
  }),
  BasicAttackStage3: line('Normal', 'Basic Attack Stage 3 DMG', {
    data: { multiplier: '123.37%', scaling: 'atk', element: 'Spectro', type: 'Basic', concerto: 6.57, energy: 1.83, skillIcon: 'skill:1004501' },
    gains: { Overflow: 30 }, // estimate (Optical Sampling Stage; no number in the text or data)
  }),
  DodgeCounter: line('Normal', 'Dodge Counter DMG', {
    data: { multiplier: '239.97%', scaling: 'atk', element: 'Spectro', type: 'Basic', concerto: 7.38, energy: 2.05, skillIcon: 'skill:1004501' },
    gains: { Overflow: 30 }, // estimate (Optical Sampling Stage; no number in the text or data)
  }),
  MidAirAttack: line('Normal', 'Mid-air Attack DMG', {
    data: { multiplier: '14.37%+129.28%', scaling: 'atk', element: 'Spectro', type: 'Basic', concerto: 7.66, energy: 2.14, skillIcon: 'skill:1004501' },
    gains: { Overflow: 30 }, // estimate (Optical Sampling Stage; no number in the text or data)
  }),
  BasicAttackSparkCollisionLv1: line('Normal', 'Basic Attack - Spark Collision Lv. 1 DMG', {
    data: { multiplier: '55.56%*2', scaling: 'atk', element: 'Spectro', type: 'Basic', concerto: 5.92, energy: 1.66, skillIcon: 'skill:1004501' },
    spends: { Overflow: 120 }, // needs full Overflow; at full charge it becomes 120 Lumiflow (the machine)
  }),
  BasicAttackSparkCollisionLv2: line('Normal', 'Basic Attack - Spark Collision Lv. 2 DMG', {
    data: { multiplier: '166.67%*2', scaling: 'atk', element: 'Spectro', type: 'Basic', concerto: 17.76, energy: 4.94, skillIcon: 'skill:1004501' },
    spends: { Overflow: 120 }, // needs full Overflow; at full charge it becomes 120 Lumiflow (the machine)
  }),
  BasicAttackSparkCollisionLv3: line('Normal', 'Basic Attack - Spark Collision Lv. 3 DMG', {
    data: { multiplier: '277.78%*2', scaling: 'atk', element: 'Spectro', type: 'Basic', concerto: 29.6, energy: 8.22, skillIcon: 'skill:1004501' },
    spends: { Overflow: 120 }, // needs full Overflow; at full charge it becomes 120 Lumiflow (the machine)
  }),
  KaleidoscopicParadeBasicAttackStage1: line('Normal', 'Kaleidoscopic Parade - Basic Attack Stage 1 DMG', {
    data: { multiplier: '82.81%', scaling: 'atk', element: 'Spectro', type: 'Basic', concerto: 4.41, energy: 1.23, skillIcon: 'skill:1004501' },
    gains: { Lumiflow: 24 }, // estimate: ~1s of 20%/s Lumiflow during the move
  }),
  KaleidoscopicParadeBasicAttackStage2: line('Normal', 'Kaleidoscopic Parade - Basic Attack Stage 2 DMG', {
    data: { multiplier: '38.87%*2', scaling: 'atk', element: 'Spectro', type: 'Basic', concerto: 4.14, energy: 1.16, skillIcon: 'skill:1004501' },
    gains: { Lumiflow: 24 }, // estimate: ~1s of 20%/s Lumiflow during the move
  }),
  KaleidoscopicParadeBasicAttackStage3: line('Normal', 'Kaleidoscopic Parade - Basic Attack Stage 3 DMG', {
    data: { multiplier: '37.75%*3', scaling: 'atk', element: 'Spectro', type: 'Basic', concerto: 6.03, energy: 1.68, skillIcon: 'skill:1004501' },
    gains: { Lumiflow: 24 }, // estimate: ~1s of 20%/s Lumiflow during the move
  }),
  KaleidoscopicParadeBasicAttackStage4: line('Normal', 'Kaleidoscopic Parade - Basic Attack Stage 4 DMG', {
    data: { multiplier: '29.75%*2+44.62%+44.62%', scaling: 'atk', element: 'Spectro', type: 'Basic', concerto: 7.94, energy: 2.2, skillIcon: 'skill:1004501' },
    gains: { Lumiflow: 24 }, // estimate: ~1s of 20%/s Lumiflow during the move
  }),
  KaleidoscopicParadeBasicAttackStage5: line('Normal', 'Kaleidoscopic Parade - Basic Attack Stage 5 DMG', {
    data: { multiplier: '75.54%+15.11%*5+100.72%', scaling: 'atk', element: 'Spectro', type: 'Basic', concerto: 13.45, energy: 3.76, skillIcon: 'skill:1004501' },
    gains: { Lumiflow: 24 }, // estimate: ~1s of 20%/s Lumiflow during the move
  }),
  KaleidoscopicParadeDodgeCounter: line('Normal', 'Kaleidoscopic Parade - Dodge Counter', {
    data: { multiplier: '184.20%', scaling: 'atk', element: 'Spectro', type: 'Basic', concerto: 4.41, energy: 1.23, skillIcon: 'skill:1004501' },
    gains: { Lumiflow: 24 }, // estimate: ~1s of 20%/s Lumiflow during the move
  }),
  KaleidoscopicParadeGroundHeavyAttack: line('Normal', 'Kaleidoscopic Parade - Ground Heavy Attack DMG', {
    data: { multiplier: '17.63%*7', scaling: 'atk', element: 'Spectro', type: 'Basic', concerto: 6.58, energy: 2.94, skillIcon: 'skill:1004501' },
    gains: { Lumiflow: 24 }, // estimate: ~1s of 20%/s Lumiflow during the move
  }),
  KaleidoscopicParadeGraffitiBlast: line('Normal', 'Kaleidoscopic Parade - Graffiti Blast DMG', {
    data: { multiplier: '104.78%', scaling: 'atk', element: 'Spectro', type: 'Basic', concerto: 5.58, energy: 1.55, skillIcon: 'skill:1004501' },
  }),
  KaleidoscopicParadeMidAirAttack: line('Normal', 'Kaleidoscopic Parade - Mid-Air Attack DMG', {
    data: { multiplier: '14.37%+129.28%', scaling: 'atk', element: 'Spectro', type: 'Basic', concerto: 7.66, energy: 2.14, skillIcon: 'skill:1004501' },
  }),
  KaleidoscopicParadeMidAirHeavyAttack: line('Normal', 'Kaleidoscopic Parade - Mid-air Heavy Attack DMG', {
    data: { multiplier: '34.77%*7', scaling: 'atk', element: 'Spectro', type: 'Basic', concerto: 13.02, energy: 5.81, skillIcon: 'skill:1004501' },
    gains: { Lumiflow: 24 }, // estimate: ~1s of 20%/s Lumiflow during the move
  }),
  // Skill · Lynae-Style Palettes
  LynaeStylePalettes: line('Skill', 'Lynae-Style Palettes DMG', {
    data: { multiplier: '139.31%+46.44%*3', scaling: 'atk', element: 'Spectro', type: 'Skill', concerto: 9.83, energy: 8.75, skillIcon: 'skill:1004502' },
    gains: { Overflow: 20 }, // estimate: Prydwen's Intro (100) → Skill reaches the 120 Spark Collision needs
  }),
  AdditiveColor: line('Skill', 'Additive Color DMG', {
    data: { multiplier: '116.31%*2', scaling: 'atk', element: 'Spectro', type: 'Skill', concerto: 8.2, energy: 6.92, skillIcon: 'skill:1004502' },
    gains: { Lumiflow: 24 }, // estimate: ~1s of 20%/s Lumiflow during the move
    upgrades: [
      {
        seq: 3, id: 'c.lyn.s3hue', group: Group.Sequence, source: Sequence.S3PremixedHue,
        text: 'Each stack: Additive Color Spectro DMG +55% (max 25)',
        condition: stacks('Premixed Hue stacks', 25),
        mods: [{ key: Stat.SpectroDmg, value: 55 }],
        label: 'Additive Color',
      },
    ],
  }),
  // Liberation · Prismatic Overblast
  PrismaticOverblast: line('Liberation', 'Prismatic Overblast DMG', {
    data: { multiplier: '87.48%*10', scaling: 'atk', element: 'Spectro', type: 'Liberation', skillIcon: 'skill:1004503' },
    upgrades: [
      {
        seq: 5, id: 'c.lyn.s5', group: Group.Sequence, source: Sequence.S5,
        text: 'Prismatic Overblast multiplier +70%',
        mods: [{ key: Mod.MultBonus, value: 70 }],
        label: 'Prismatic Overblast',
      },
    ],
  }),
  BasicAttackToAVividTomorrow: line('Liberation', 'Basic Attack - To a Vivid Tomorrow! DMG', {
    data: { multiplier: '8.38%*12+10.05%*10', scaling: 'atk', element: 'Spectro', type: 'Basic', concerto: 19.42, energy: 5.46, skillIcon: 'skill:1004503' },
    gains: { Lumiflow: 24 }, // estimate: ~1s of 20%/s Lumiflow during the move
  }),
  // Intro · Time to Show Some Colors!
  TimeToShowSomeColors: line('Intro', 'Time to Show Some Colors! DMG', {
    data: { multiplier: '22.48%*10', scaling: 'atk', element: 'Spectro', type: 'Intro', concerto: 12, energy: 13.4, skillIcon: 'skill:1004506' },
    gains: { Overflow: 100, Lumiflow: 24 }, // Intro: 100 Overflow (Optical Sampling Stage); in Kaleidoscopic Parade ~1s of 20%/s Lumiflow (estimate)
    shifts: FLUX,
  }),
  // TuneBreak · Spectral Analysis
  SpectralAnalysisDiscordedTune: line('TuneBreak', 'Spectral Analysis - Discorded Tune DMG', {
    data: { multiplier: '1880.75%', scaling: 'atk', element: 'Spectro', type: 'Other', skillIcon: 'skill:1004510' },
  }),
  // Forte · Chromaticity Modeling
  BasicAttackIridescentSplash: line('Forte', 'Basic Attack - Iridescent Splash DMG', {
    data: { multiplier: '304.18%', scaling: 'atk', element: 'Spectro', type: 'Basic', concerto: 7.65, energy: 8.13, skillIcon: 'skill:1004507' },
    spends: { TrueColor: 3 },
    shifts: FLUX,
    upgrades: [
      UPGRADE_S3,
      UPGRADE_S6,
    ],
  }),
  BasicAttackVisualImpact: line('Forte', 'Basic Attack - Visual Impact DMG', {
    data: { multiplier: '1216.72%', scaling: 'atk', element: 'Spectro', type: 'Basic', concerto: 14.58, energy: 14.05, skillIcon: 'skill:1004507' },
    spends: { TrueColor: 3 },
    shifts: FLUX,
    upgrades: [
      UPGRADE_S3,
      UPGRADE_S6,
    ],
  }),
  BasicAttackPolychromeLeap1: line('Forte', 'Basic Attack - Polychrome Leap 1', {
    data: { multiplier: '33.80%*3', scaling: 'atk', element: 'Spectro', type: 'Basic', concerto: 5.4, energy: 2.25, skillIcon: 'skill:1004507' },
    gains: { TrueColor: 1 }, spends: { Lumiflow: 40 }, // 1/3 of the max Lumiflow; +1 True Color in combat
    shifts: FLUX,
    upgrades: [
      UPGRADE_S1,
    ],
  }),
  BasicAttackPolychromeLeap2: line('Forte', 'Basic Attack - Polychrome Leap 2', {
    data: { multiplier: '16.90%*6', scaling: 'atk', element: 'Spectro', type: 'Basic', concerto: 5.4, energy: 2.28, skillIcon: 'skill:1004507' },
    gains: { TrueColor: 1 }, spends: { Lumiflow: 40 }, // 1/3 of the max Lumiflow; +1 True Color in combat
    shifts: FLUX,
    upgrades: [
      UPGRADE_S1,
    ],
  }),
  BasicAttackPolychromeLeap3: line('Forte', 'Basic Attack - Polychrome Leap 3', {
    data: { multiplier: '13.10%*8', scaling: 'atk', element: 'Spectro', type: 'Basic', concerto: 5.6, energy: 2.4, skillIcon: 'skill:1004507' },
    gains: { TrueColor: 1 }, spends: { Lumiflow: 40 }, // 1/3 of the max Lumiflow; +1 True Color in combat
    shifts: FLUX,
    upgrades: [
      UPGRADE_S1,
    ],
  }),
  TuneRuptureResponseSpectralAnalysis: line('Forte', 'Tune Rupture Response - Spectral Analysis DMG', {
    data: { multiplier: '1880.75%', scaling: 'atk', element: 'Spectro', type: 'TuneRupture', skillIcon: 'skill:1004507' },
  }),
};
