import { lineOf, stacks, toggle, upgrade, type Shift } from '../define';
import { Group, Mod, Stat, Tune } from '../../enums';
import { Forte, Inherent, ResonanceMode, Sequence, When } from './enums';
import type { ResourceName } from './resources';

const line = lineOf<ResourceName>();
// Resonance Mode - Tune Rupture: these lines inflict Tune Rupture - Shifting (her Forte text; once per 3s per skill isn't counted)
const SHIFTS: Shift[] = [{ state: Tune.RuptureShifting, mode: ResonanceMode.TuneRupture }];

// Upgrades on several lines: each line they touch lists them in `upgrades`
const UPGRADE_INSTANT = upgrade({
  seq: 0, id: 'c.aem.instant', group: Group.Self, source: Inherent.BeforeAllSounds,
  text: 'In Instant Response: Heavy Attack - Aemeath / Mech DMG Amplified by 200%',
  condition: toggle('In Instant Response'),
  mods: [{ key: Mod.Amplify, value: 200 }],
  label: 'Heavy Attack - Aemeath / Mech',
});
const UPGRADE_S1 = upgrade({
  seq: 1, id: 'c.aem.s1', group: Group.Sequence, source: Sequence.S1,
  text: 'In Instant Response: Heavy Attack - Aemeath / Mech Crit. DMG +300%',
  condition: toggle('In Instant Response', { key: 'c.aem.instant' }),
  mods: [{ key: Stat.CritDmg, value: 300 }],
  label: 'Heavy Attack - Aemeath / Mech',
});
const UPGRADE_S2 = upgrade({
  seq: 2, id: 'c.aem.s2', group: Group.Sequence, source: Sequence.S2,
  text: 'Seraphic Duet: Overture / Encore multipliers +100%',
  mods: [{ key: Mod.MultBonus, value: 100 }],
  label: 'Seraphic Duet',
});

/**
 * Aemeath's skill lines: every damage line of their kit, by skill. Use them by name: `ref(Skill.X)` in the machine,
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
  // Normal · Infinity Calibration
  BasicAttackAemeathStage1: line('Normal', 'Basic Attack - Aemeath Stage 1 DMG', {
    data: { multiplier: '46.35%', scaling: 'atk', element: 'Fusion', type: 'Basic', concerto: 1.67, energy: 0.84, gauges: { 1: 329 }, skillIcon: 'skill:1004601' },
  }),
  BasicAttackAemeathStage2: line('Normal', 'Basic Attack - Aemeath Stage 2 DMG', {
    data: { multiplier: '13.89%+20.84%+34.73%', scaling: 'atk', element: 'Fusion', type: 'Basic', concerto: 2.5, energy: 1.26, gauges: { 1: 644 }, skillIcon: 'skill:1004601' },
  }),
  BasicAttackAemeathStage3: line('Normal', 'Basic Attack - Aemeath Stage 3 DMG', {
    data: { multiplier: '9.32%*3+18.63%+46.56%', scaling: 'atk', element: 'Fusion', type: 'Basic', concerto: 3.37, energy: 1.69, gauges: { 1: 1666 }, skillIcon: 'skill:1004601' },
    shifts: SHIFTS,
  }),
  BasicAttackAemeathStage4: line('Normal', 'Basic Attack - Aemeath Stage 4 DMG', {
    data: { multiplier: '6.73%*5+100.94%', scaling: 'atk', element: 'Fusion', type: 'Basic', concerto: 4.88, energy: 2.47, gauges: { 1: 2331 }, skillIcon: 'skill:1004601' },
    shifts: SHIFTS,
  }),
  HeavyAttackAemeathChargedI: line('Normal', 'Heavy Attack - Aemeath Charged I DMG', {
    data: { multiplier: '18.57%+74.26%', scaling: 'atk', element: 'Fusion', type: 'Liberation', concerto: 3.34, energy: 1.68, skillIcon: 'skill:1004601' },
    upgrades: [
      UPGRADE_INSTANT,
      UPGRADE_S1,
    ],
  }),
  HeavyAttackAemeathChargedII: line('Normal', 'Heavy Attack - Aemeath Charged II DMG', {
    data: { multiplier: '11.60%*4+185.60%', scaling: 'atk', element: 'Fusion', type: 'Liberation', concerto: 8.35, energy: 4.18, skillIcon: 'skill:1004601' },
    changes: [{ when: When.InstantUnbound, source: Forte.SynchronizationRate, gains: { SynchronizationRate: 200 } }], // in Instant Response + Unbound
    upgrades: [
      UPGRADE_INSTANT,
      UPGRADE_S1,
    ],
  }),
  MidAirAttackAemeath: line('Normal', 'Mid-air Attack - Aemeath DMG', {
    data: { multiplier: '86.29%', scaling: 'atk', element: 'Fusion', type: 'Basic', concerto: 3.1, energy: 1.55, gauges: { 1: 1171 }, skillIcon: 'skill:1004601' },
  }),
  DodgeCounterAemeath: line('Normal', 'Dodge Counter - Aemeath DMG', {
    data: { multiplier: '26.02%*3+52.03%+130.06%', scaling: 'atk', element: 'Fusion', type: 'Basic', concerto: 6.37, energy: 3.19, gauges: { 1: 2899 }, skillIcon: 'skill:1004601' },
  }),
  // Skill · Shared Voyage
  SyncStrikeArmamentMerge: line('Skill', 'Sync Strike: Armament Merge DMG', {
    data: { multiplier: '26.92%+40.38%+67.29%', scaling: 'atk', element: 'Fusion', type: 'Skill/Basic', concerto: 4.85, energy: 2.43, gauges: { 1: 1979 }, skillIcon: 'skill:1004602' },
    shifts: SHIFTS,
  }),
  SyncStrikeCallOfDawn: line('Skill', 'Sync Strike: Call of Dawn DMG', {
    data: { multiplier: '16.33%*3+114.28%', scaling: 'atk', element: 'Fusion', type: 'Skill', concerto: 5.88, energy: 2.96, gauges: { 1: 2218 }, skillIcon: 'skill:1004602' },
    shifts: SHIFTS,
  }),
  BasicAttackMechStage1: line('Skill', 'Basic Attack - Mech Stage 1 DMG', {
    data: { multiplier: '23.20%*3', scaling: 'atk', element: 'Fusion', type: 'Basic', concerto: 2.52, energy: 1.26, gauges: { 1: 645 }, skillIcon: 'skill:1004602' },
  }),
  BasicAttackMechStage2: line('Skill', 'Basic Attack - Mech Stage 2 DMG', {
    data: { multiplier: '18.57%+74.26%', scaling: 'atk', element: 'Fusion', type: 'Basic', concerto: 3.34, energy: 1.68, gauges: { 1: 960 }, skillIcon: 'skill:1004602' },
  }),
  BasicAttackMechStage3: line('Skill', 'Basic Attack - Mech Stage 3 DMG', {
    data: { multiplier: '3.89%*6+81.54%+11.65%', scaling: 'atk', element: 'Fusion', type: 'Basic', concerto: 4.19, energy: 2.1, gauges: { 1: 1988 }, skillIcon: 'skill:1004602' },
    shifts: SHIFTS,
  }),
  BasicAttackMechStage4: line('Skill', 'Basic Attack - Mech Stage 4 DMG', {
    data: { multiplier: '40.38%+94.21%', scaling: 'atk', element: 'Fusion', type: 'Basic', concerto: 4.85, energy: 2.43, gauges: { 1: 2328 }, skillIcon: 'skill:1004602' },
    shifts: SHIFTS,
  }),
  HeavyAttackMechChargedI: line('Skill', 'Heavy Attack - Mech Charged I DMG', {
    data: { multiplier: '92.83%', scaling: 'atk', element: 'Fusion', type: 'Liberation', concerto: 3.34, energy: 1.67, skillIcon: 'skill:1004602' },
    upgrades: [
      UPGRADE_INSTANT,
      UPGRADE_S1,
    ],
  }),
  HeavyAttackMechChargedII: line('Skill', 'Heavy Attack - Mech Charged II DMG', {
    data: { multiplier: '232.00%', scaling: 'atk', element: 'Fusion', type: 'Liberation', concerto: 8.34, energy: 4.17, skillIcon: 'skill:1004602' },
    changes: [{ when: When.InstantUnbound, source: Forte.SynchronizationRate, gains: { SynchronizationRate: 200 } }], // in Instant Response + Unbound
    upgrades: [
      UPGRADE_INSTANT,
      UPGRADE_S1,
    ],
  }),
  MidAirAttackMech: line('Skill', 'Mid-air Attack - Mech DMG', {
    data: { multiplier: '73.35%+4.32%*3', scaling: 'atk', element: 'Fusion', type: 'Basic', concerto: 3.12, energy: 1.56, gauges: { 1: 1173 }, skillIcon: 'skill:1004602' },
  }),
  DodgeCounterMech: line('Skill', 'Dodge Counter - Mech DMG', {
    data: { multiplier: '9.45%*6+198.44%+28.35%', scaling: 'atk', element: 'Fusion', type: 'Basic', concerto: 7.19, energy: 3.6, gauges: { 1: 3220 }, skillIcon: 'skill:1004602' },
  }),
  // Liberation · Towards the Daybreak
  HeavenfallEdictOverdrive: line('Liberation', 'Heavenfall Edict: Overdrive DMG', {
    data: { multiplier: '200.80%+267.74%*3', scaling: 'atk', element: 'Fusion', type: 'Liberation', skillIcon: 'skill:1004603' },
    gains: { SynchronizationRate: 30, ResonanceRate: 1 }, // Forte: +30 Synchronization Rate, +1 Resonance Rate (+1 more in Starlume Acceleration: the machine)
    upgrades: [
      {
        seq: 3, id: 'c.aem.s3b', group: Group.Sequence, source: Sequence.S3,
        text: 'Heavenfall Edict: Overdrive multiplier +40%',
        mods: [{ key: Mod.MultBonus, value: 40 }],
        label: 'Heavenfall Edict: Overdrive',
      },
    ],
  }),
  HeavenfallEdictFinale: line('Liberation', 'Heavenfall Edict: Finale DMG', {
    data: { multiplier: '1789.29%', scaling: 'atk', element: 'Fusion', type: 'Liberation', energy: 20, skillIcon: 'skill:1004603' },
    spends: { SynchronizationRate: 200, ResonanceRate: 4 }, // needs both full; depletes them
    upgrades: [
      {
        seq: 0, id: 'c.aem.stars.finale', group: Group.Self, source: Inherent.BetweenTheStars,
        text: 'At full stacks (from S3: after the first trigger): Heavenfall Edict: Finale DMG Amplified by 25%',
        condition: toggle('Between the Stars at full stacks'),
        mods: [{ key: Mod.Amplify, value: 25 }],
        label: 'Heavenfall Edict: Finale',
      },
      {
        seq: 3, id: 'c.aem.s3', group: Group.Sequence, source: Sequence.S3,
        text: 'Heavenfall Edict: Finale multiplier +100%',
        mods: [{ key: Mod.MultBonus, value: 100 }],
        label: 'Heavenfall Edict: Finale',
      },
    ],
  }),
  // Intro · Overture of Departure
  SongsAcrossTheUniverse: line('Intro', 'Songs Across the Universe DMG', {
    data: { multiplier: '13.46%*2+107.66%', scaling: 'atk', element: 'Fusion', type: 'Intro', energy: 10, skillIcon: 'skill:1004606' },
    gains: { SynchronizationRate: 40 }, // Forte: Intro +40 Synchronization Rate
    shifts: SHIFTS,
  }),
  DebutOfMeteoricRadiance: line('Intro', 'Debut of Meteoric Radiance DMG', {
    data: { multiplier: '65.30%+97.95%', scaling: 'atk', element: 'Fusion', type: 'Intro', energy: 10, skillIcon: 'skill:1004606' },
    gains: { SynchronizationRate: 40 }, // Forte: Intro +40 Synchronization Rate
    shifts: SHIFTS,
  }),
  // Forte · To Sculpt the Silence
  SeraphicDuetEncore: line('Forte', 'Seraphic Duet: Encore DMG', {
    data: { multiplier: '17.90%*4+35.79%*3+178.93%', scaling: 'atk', element: 'Fusion', type: 'Liberation', concerto: 10, energy: 5, skillIcon: 'skill:1004607' },
    gains: { ResonanceRate: 1 }, spends: { SynchronizationRate: 100 },
    upgrades: [
      UPGRADE_S2,
    ],
  }),
  SeraphicDuetOverture: line('Forte', 'Seraphic Duet: Overture DMG', {
    data: { multiplier: '17.90%+14.92%*6+23.86%*3+59.65%*3', scaling: 'atk', element: 'Fusion', type: 'Liberation', concerto: 10.04, energy: 5.05, skillIcon: 'skill:1004607' },
    gains: { ResonanceRate: 1 }, spends: { SynchronizationRate: 100 },
    upgrades: [
      UPGRADE_S2,
    ],
  }),
  // Tune Rupture mode: 5 instances (+10 in Stardust Resonance) per Seraphic Duet; the rotation counts them (rotation/tune.ts)
  SeraphicDuetBonusDMGPerInstance: line('Forte', 'Seraphic Duet Bonus DMG (Per Instance)', {
    data: { multiplier: '109.35%', scaling: 'atk', element: 'Fusion', type: 'TuneRupture', skillIcon: 'skill:1004607' },
    upgrades: [
      upgrade({
        seq: 0, id: 'c.aem.trail', group: Group.Self, source: Forte.ToSculptTheSilence,
        text: 'Each Rupturous Trail stack Seraphic Duet removes: its Tune Rupture DMG multiplier +4%',
        condition: stacks('Rupturous Trail stacks removed', 30),
        mods: [{ key: Mod.MultBonus, value: 4 }],
        label: 'Seraphic Duet Bonus DMG',
      }),
      upgrade({
        seq: 2, id: 'c.aem.s2.trail', group: Group.Sequence, source: Sequence.S2,
        text: 'Each Seraphic Duet instance that already hit the target: later instances’ multiplier +20% (max 5; the rotation counts the average)',
        condition: stacks('Seraphic Duet instances on the target', 5),
        mods: [{ key: Mod.MultBonus, value: 20 }],
        label: 'Seraphic Duet Bonus DMG',
      }),
    ],
  }),
  TuneRuptureResponseStarburst: line('Forte', 'Tune Rupture Response - Starburst DMG', {
    data: { multiplier: '596.43%', scaling: 'atk', element: 'Fusion', type: 'TuneRupture', skillIcon: 'skill:1004607' },
  }),
};
