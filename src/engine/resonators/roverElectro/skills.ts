import { lineOf, upgrade } from '../define';
import { Group, Mod, NegativeStatus } from '../../enums';
import { Forte, Sequence, When } from './enums';
import type { ResourceName } from './resources';

const line = lineOf<ResourceName>();

// Upgrades on several lines: each line they touch lists them in `upgrades`
const UPGRADE_S6 = upgrade({
  seq: 6, id: 'c.rove.s6', group: Group.Sequence, source: Sequence.S6,
  text: 'Thrum of All Sounds / Thunder Bane multipliers +20%',
  mods: [{ key: Mod.MultBonus, value: 20 }],
  label: 'Thrum of All Sounds and Thunder Bane',
});

/**
 * Rover: Electro's skill lines: every damage line of their kit, by skill. Use them by name: `ref(Skill.X)` in the machine,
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
  // Normal · Deterrence
  BasicAttackStage1: line('Normal', 'Basic Attack Stage 1 DMG', {
    data: { multiplier: '51.08%', scaling: 'atk', element: 'Electro', type: 'Basic', concerto: 3.31, energy: 0.92, gauges: { 0: 612 }, skillIcon: 'skill:1005501' },
  }),
  BasicAttackStage2: line('Normal', 'Basic Attack Stage 2 DMG', {
    data: { multiplier: '26.00%+39.00%', scaling: 'atk', element: 'Electro', type: 'Basic', concerto: 4.22, energy: 1.18, gauges: { 0: 780 }, skillIcon: 'skill:1005501' },
  }),
  BasicAttackStage3: line('Normal', 'Basic Attack Stage 3 DMG', {
    data: { multiplier: '13.27%*7', scaling: 'atk', element: 'Electro', type: 'Basic', concerto: 6.02, energy: 1.68, gauges: { 0: 1113 }, skillIcon: 'skill:1005501' },
  }),
  BasicAttackStage4: line('Normal', 'Basic Attack Stage 4 DMG', {
    data: { multiplier: '72.82%+109.22%', scaling: 'atk', element: 'Electro', type: 'Basic', concerto: 11.78, energy: 3.28, gauges: { 0: 2182 }, skillIcon: 'skill:1005501' },
  }),
  BasicAttackRiposteStrike: line('Normal', 'Basic Attack - Riposte Strike DMG', {
    data: { multiplier: '55.95%', scaling: 'atk', element: 'Electro', type: 'Basic', concerto: 3.62, energy: 1.01, gauges: { 0: 670 }, skillIcon: 'skill:1005501' },
  }),
  BasicAttackRiposteStrikeCrumble: line('Normal', 'Basic Attack - Riposte Strike: Crumble DMG', {
    data: { multiplier: '59.43%', scaling: 'atk', element: 'Electro', type: 'Basic', concerto: 3.85, energy: 1.07, gauges: { 0: 712 }, skillIcon: 'skill:1005501' },
  }),
  MidAirAttackHavocStage1: line('Normal', 'Mid-air Attack - Havoc Stage 1 DMG', {
    data: { multiplier: '32.43%', scaling: 'atk', element: 'Havoc', type: 'Basic', concerto: 2.1, energy: 0.59, gauges: { 0: 388 }, skillIcon: 'skill:1005501' },
  }),
  MidAirAttackHavocStage2: line('Normal', 'Mid-air Attack - Havoc Stage 2 DMG', {
    data: { multiplier: '37.16%', scaling: 'atk', element: 'Havoc', type: 'Basic', concerto: 2.41, energy: 0.67, gauges: { 0: 445 }, skillIcon: 'skill:1005501' },
  }),
  MidAirAttackHavocStage3: line('Normal', 'Mid-air Attack - Havoc Stage 3 DMG', {
    data: { multiplier: '37.54%+37.54%+38.68%', scaling: 'atk', element: 'Havoc', type: 'Basic', concerto: 7.37, energy: 2.06, gauges: { 0: 1364 }, skillIcon: 'skill:1005501' },
  }),
  MidAirAttack: line('Normal', 'Mid-air Attack DMG', {
    data: { multiplier: '104.94%', scaling: 'atk', element: 'Electro', type: 'Basic', concerto: 6.79, energy: 1.89, gauges: { 0: 1257 }, skillIcon: 'skill:1005501' },
  }),
  DodgeCounter: line('Normal', 'Dodge Counter DMG', {
    data: { multiplier: '74.25%+74.25%', scaling: 'atk', element: 'Electro', type: 'Basic', concerto: 4.22, energy: 1.18, gauges: { 0: 1780 }, skillIcon: 'skill:1005501' },
  }),
  MidAirDodgeCounter: line('Normal', 'Mid-air Dodge Counter DMG', {
    data: { multiplier: '188.44%', scaling: 'atk', element: 'Electro', type: 'Basic', concerto: 6.79, energy: 1.89, gauges: { 0: 2257 }, skillIcon: 'skill:1005501' },
  }),
  // Skill · Thunderclap
  Thunderclap: line('Skill', 'Skill DMG', {
    data: { multiplier: '100.20%*2', scaling: 'atk', element: 'Electro', type: 'Skill', concerto: 9.8, energy: 11.34, gauges: { 0: 890 }, skillIcon: 'skill:1005502' },
  }),
  BasicAttackRepel: line('Skill', 'Basic Attack - Repel DMG', {
    data: { multiplier: '56.12%+84.17%', scaling: 'atk', element: 'Electro', type: 'Basic', concerto: 9.08, energy: 2.53, gauges: { 0: 1680 }, skillIcon: 'skill:1005502' },
  }),
  // Liberation · Ultimate Tactics
  UltimateTactics: line('Liberation', 'Skill DMG', {
    data: { multiplier: '1192.86%', scaling: 'atk', element: 'Electro', type: 'Liberation', skillIcon: 'skill:1005503' },
    inflicts: { status: NegativeStatus.ElectroFlare, stacks: 0 },
    changes: [{ seq: 2, source: Sequence.S2, inflicts: { stacks: 5 } }],
    upgrades: [
      {
        seq: 4, id: 'c.rove.s4', group: Group.Sequence, source: Sequence.S4,
        text: 'Ultimate Tactics multiplier +20%',
        mods: [{ key: Mod.MultBonus, value: 20 }],
        label: 'Resonance Liberation',
      },
    ],
  }),
  // Intro · Thunderous Fury
  ThunderousFury: line('Intro', 'Skill DMG', {
    data: { multiplier: '33.41%*2+100.21%', scaling: 'atk', element: 'Electro', type: 'Intro', concerto: 10.8, energy: 3, gauges: { 0: 5300 }, skillIcon: 'skill:1005506' },
  }),
  // Forte · Myriad Omens' Mandate
  Overshock: line('Forte', 'Overshock DMG', {
    data: { multiplier: '80.72%*7+423.77%+423.77%', scaling: 'atk', element: 'Electro', type: 'Skill', concerto: 18.33, energy: 15.15, skillIcon: 'skill:1005507' },
    inflicts: { status: NegativeStatus.ElectroFlare, stacks: 10 },
    spends: { ElectricSurge: 120 }, // needs it full
    changes: [{ when: When.Held, source: Forte.Overshock, spendConcerto: 60 }], // → Apex Resonance
    upgrades: [
      {
        seq: 3, id: 'c.rove.s3', group: Group.Sequence, source: Sequence.S3,
        text: 'Overshock multiplier +20%',
        mods: [{ key: Mod.MultBonus, value: 20 }],
        label: 'Overshock',
      },
    ],
  }),
  ThrumOfAllSoundsSpectroStage1: line('Forte', 'Thrum of All Sounds: Spectro Stage 1 DMG', {
    data: { multiplier: '99.12%', scaling: 'atk', element: 'Spectro', type: 'Skill', concerto: 3.23, energy: 0.9, gauges: { 1: 394 }, skillIcon: 'skill:1005507' },
    upgrades: [
      UPGRADE_S6,
    ],
  }),
  ThrumOfAllSoundsSpectroStage2: line('Forte', 'Thrum of All Sounds: Spectro Stage 2 DMG', {
    data: { multiplier: '49.06%+49.06%+65.41%', scaling: 'atk', element: 'Spectro', type: 'Skill', concerto: 6.57, energy: 1.83, gauges: { 1: 803 }, skillIcon: 'skill:1005507' },
    upgrades: [
      UPGRADE_S6,
    ],
  }),
  ThrumOfAllSoundsSpectroStage3: line('Forte', 'Thrum of All Sounds: Spectro Stage 3 DMG', {
    data: { multiplier: '102.06%+153.08%', scaling: 'atk', element: 'Spectro', type: 'Skill', concerto: 7.77, energy: 2.17, gauges: { 1: 950 }, skillIcon: 'skill:1005507' },
    upgrades: [
      UPGRADE_S6,
    ],
  }),
  ThrumOfAllSoundsHavocStage1: line('Forte', 'Thrum of All Sounds: Havoc Stage 1 DMG', {
    data: { multiplier: '14.98%*3+104.82%', scaling: 'atk', element: 'Havoc', type: 'Skill', concerto: 7.18, energy: 2, gauges: { 1: 878 }, skillIcon: 'skill:1005507' },
    upgrades: [
      UPGRADE_S6,
    ],
  }),
  ThrumOfAllSoundsHavocStage2: line('Forte', 'Thrum of All Sounds: Havoc Stage 2 DMG', {
    data: { multiplier: '13.83%*4+82.98%', scaling: 'atk', element: 'Havoc', type: 'Skill', concerto: 7.86, energy: 2.19, gauges: { 1: 958 }, skillIcon: 'skill:1005507' },
    upgrades: [
      UPGRADE_S6,
    ],
  }),
  ThrumOfAllSoundsHavocStage3: line('Forte', 'Thrum of All Sounds: Havoc Stage 3 DMG', {
    data: { multiplier: '62.51%+62.51%+20.84%+20.84%+20.84%+20.84%', scaling: 'atk', element: 'Havoc', type: 'Skill', concerto: 10.4, energy: 2.9, gauges: { 1: 1270 }, skillIcon: 'skill:1005507' },
    upgrades: [
      UPGRADE_S6,
    ],
  }),
  ThrumOfAllSoundsSilencingBlade: line('Forte', 'Thrum of All Sounds: Silencing Blade DMG', {
    data: { multiplier: '47.07%*5+235.33%', scaling: 'atk', element: 'Aero', type: 'Skill', concerto: 16.48, energy: 4.59, gauges: { 1: 2016 }, skillIcon: 'skill:1005507' },
    upgrades: [
      UPGRADE_S6,
    ],
  }),
  ThrumOfAllSoundsAero: line('Forte', 'Thrum of All Sounds: Aero DMG', {
    data: { multiplier: '158.09%', scaling: 'atk', element: 'Aero', type: 'Skill', concerto: 4.59, energy: 1.28, gauges: { 1: 561 }, skillIcon: 'skill:1005507' },
    upgrades: [
      UPGRADE_S6,
    ],
  }),
  ThrumOfAllSoundsHavocMidAirAttackStage1: line('Forte', 'Thrum of All Sounds: Havoc Mid-air Attack Stage 1 DMG', {
    data: { multiplier: '50.63%', scaling: 'atk', element: 'Havoc', type: 'Skill', concerto: 2.1, energy: 0.59, gauges: { 1: 256 }, skillIcon: 'skill:1005507' },
    upgrades: [
      UPGRADE_S6,
    ],
  }),
  ThrumOfAllSoundsHavocMidAirAttackStage2: line('Forte', 'Thrum of All Sounds: Havoc Mid-air Attack Stage 2 DMG', {
    data: { multiplier: '63.82%', scaling: 'atk', element: 'Havoc', type: 'Skill', concerto: 2.41, energy: 0.67, gauges: { 1: 294 }, skillIcon: 'skill:1005507' },
    upgrades: [
      UPGRADE_S6,
    ],
  }),
  ThrumOfAllSoundsHavocMidAirAttackStage3: line('Forte', 'Thrum of All Sounds: Havoc Mid-air Attack Stage 3 DMG', {
    data: { multiplier: '91.51%+91.51%+94.28%', scaling: 'atk', element: 'Havoc', type: 'Skill', concerto: 7.37, energy: 2.06, gauges: { 1: 900 }, skillIcon: 'skill:1005507' },
    upgrades: [
      UPGRADE_S6,
    ],
  }),
  ThrumOfAllSoundsAeroMidAirAttackStage1: line('Forte', 'Thrum of All Sounds: Aero Mid-air Attack Stage 1 DMG', {
    data: { multiplier: '84.61%', scaling: 'atk', element: 'Aero', type: 'Skill', concerto: 2.89, energy: 0.81, gauges: { 1: 353 }, skillIcon: 'skill:1005507' },
    upgrades: [
      UPGRADE_S6,
    ],
  }),
  ThrumOfAllSoundsAeroMidAirAttackStage2: line('Forte', 'Thrum of All Sounds: Aero Mid-air Attack Stage 2 DMG', {
    data: { multiplier: '97.41%', scaling: 'atk', element: 'Aero', type: 'Skill', concerto: 3.19, energy: 0.89, gauges: { 1: 389 }, skillIcon: 'skill:1005507' },
    upgrades: [
      UPGRADE_S6,
    ],
  }),
  ThrumOfAllSoundsAeroPlungingAttack: line('Forte', 'Thrum of All Sounds: Aero Plunging Attack DMG', {
    data: { multiplier: '282.48%', scaling: 'atk', element: 'Aero', type: 'Skill', concerto: 7.48, energy: 2.08, gauges: { 1: 914 }, skillIcon: 'skill:1005507' },
    upgrades: [
      UPGRADE_S6,
    ],
  }),
  ThunderBane: line('Forte', 'Thunder Bane DMG', {
    data: { multiplier: '39.77%', scaling: 'atk', element: 'Electro', type: 'Skill', skillIcon: 'skill:1005507' },
    upgrades: [
      UPGRADE_S6,
    ],
  }),
};
