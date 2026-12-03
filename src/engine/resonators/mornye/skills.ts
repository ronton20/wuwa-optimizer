import { lineOf, toggle, upgrade } from '../define';
import { Group, Mod, Stat } from '../../enums';
import { Inherent, Liberation, Sequence, When } from './enums';
import type { ResourceName } from './resources';

const line = lineOf<ResourceName>();

// Upgrades on several lines: each line they touch lists them in `upgrades`
const UPGRADE_S2 = upgrade({
  seq: 2, id: 'c.mor.s2', group: Group.Sequence, source: Sequence.S2,
  text: 'Against Interfered Marker: Crit. DMG from Energy Regen over 100% (max 32%)',
  condition: toggle('Target has Interfered Marker'),
  mods: [{ key: Stat.CritDmg, value: 0, fromStat: { stat: Stat.EnergyRegen, over: 100, per: 0.2, max: 32 } }],
  label: 'all hits',
});

/**
 * Mornye's skill lines: every damage line of their kit, by skill. Use them by name: `ref(Skill.X)` in the machine,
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
  // Normal · Ground State Calibration
  BasicAttackStage1: line('Normal', 'Basic Attack Stage 1 DMG', {
    data: { multiplier: '22.27%+16.71%*2', scaling: 'atk', element: 'Fusion', type: 'Basic', concerto: 2.8, energy: 0.89, skillIcon: 'skill:1004401' },
    gains: { RestMassEnergy: 34 }, // estimate: Prydwen’s opener reaches Geopotential Shift after Basic 1-3 (see resources.ts)
    upgrades: [
      UPGRADE_S2,
    ],
  }),
  BasicAttackStage2: line('Normal', 'Basic Attack Stage 2 DMG', {
    data: { multiplier: '23.86%+23.86%+17.90%*4', scaling: 'atk', element: 'Fusion', type: 'Basic', concerto: 6, energy: 1.92, skillIcon: 'skill:1004401' },
    gains: { RestMassEnergy: 34 }, // estimate (Basic 1-3 fill it)
    upgrades: [
      UPGRADE_S2,
    ],
  }),
  BasicAttackStage3: line('Normal', 'Basic Attack Stage 3 DMG', {
    data: { multiplier: '41.36%+10.34%*6', scaling: 'atk', element: 'Fusion', type: 'Basic', concerto: 5.2, energy: 1.67, skillIcon: 'skill:1004401' },
    gains: { RestMassEnergy: 34 }, // estimate (Basic 1-3 fill it)
    upgrades: [
      UPGRADE_S2,
    ],
  }),
  BasicAttackStage4: line('Normal', 'Basic Attack Stage 4 DMG', {
    data: { multiplier: '135.20%', scaling: 'atk', element: 'Fusion', type: 'Basic', concerto: 6.8, energy: 2.13, skillIcon: 'skill:1004401' },
    gains: { RestMassEnergy: 25 }, // estimate
    upgrades: [
      UPGRADE_S2,
    ],
  }),
  BasicAttackWideFieldObservationModeStage1: line('Normal', 'Basic Attack - Wide Field Observation Mode Stage 1 DMG', {
    data: { multiplier: '13.92%*4', scaling: 'atk', element: 'Fusion', type: 'Basic', concerto: 1.4, energy: 0.88, skillIcon: 'skill:1004401' },
    gains: { RelativeMomentum: 25 }, // estimate
    upgrades: [
      UPGRADE_S2,
    ],
  }),
  BasicAttackWideFieldObservationModeStage2: line('Normal', 'Basic Attack - Wide Field Observation Mode Stage 2 DMG', {
    data: { multiplier: '25.85%*4', scaling: 'atk', element: 'Fusion', type: 'Basic', concerto: 2.56, energy: 1.64, skillIcon: 'skill:1004401' },
    gains: { RelativeMomentum: 25 }, // estimate
    upgrades: [
      UPGRADE_S2,
    ],
  }),
  BasicAttackWideFieldObservationModeStage3: line('Normal', 'Basic Attack - Wide Field Observation Mode Stage 3 DMG', {
    data: { multiplier: '9.31%*4+33.09%*2', scaling: 'atk', element: 'Fusion', type: 'Basic', concerto: 2.56, energy: 1.64, skillIcon: 'skill:1004401' },
    gains: { RelativeMomentum: 25 }, // estimate
    upgrades: [
      UPGRADE_S2,
    ],
    changes: [{ when: When.FirstStage3InMode, source: Inherent.Blueprint, concerto: 20 }],
  }),
  HeavyAttack: line('Normal', 'Heavy Attack DMG', {
    data: { multiplier: '11.10%+11.10%+14.80%', scaling: 'atk', element: 'Fusion', type: 'Heavy', concerto: 2.5, energy: 0.79, skillIcon: 'skill:1004401' },
    gains: { RestMassEnergy: 25 }, // estimate
    upgrades: [
      UPGRADE_S2,
    ],
  }),
  MidAirAttack: line('Normal', 'Mid-air Attack DMG', {
    data: { multiplier: '98.61%', scaling: 'atk', element: 'Fusion', type: 'Basic', concerto: 4.96, energy: 1.55, skillIcon: 'skill:1004401' },
    upgrades: [
      UPGRADE_S2,
    ],
  }),
  DodgeCounter: line('Normal', 'Dodge Counter DMG', {
    data: { multiplier: '162.23%', scaling: 'atk', element: 'Fusion', type: 'Basic', concerto: 8.16, energy: 2.55, skillIcon: 'skill:1004401' },
    upgrades: [
      UPGRADE_S2,
    ],
  }),
  DodgeCounterWideFieldObservationMode: line('Normal', 'Dodge Counter - Wide Field Observation Mode DMG', {
    data: { multiplier: '25.85%*4', scaling: 'atk', element: 'Fusion', type: 'Basic', concerto: 2.56, energy: 1.64, skillIcon: 'skill:1004401' },
    upgrades: [
      UPGRADE_S2,
    ],
  }),
  // Skill · Resolution
  OptimalSolution: line('Skill', 'Optimal Solution DMG', {
    data: { multiplier: '179.73%', scaling: 'atk', element: 'Fusion', type: 'Skill', concerto: 9.04, energy: 3.96, skillIcon: 'skill:1004402' },
    gains: { RestMassEnergy: 50 }, // estimate
    upgrades: [
      UPGRADE_S2,
    ],
  }),
  DistributedArray: line('Skill', 'Distributed Array DMG', {
    data: { multiplier: '39.77%*4', scaling: 'atk', element: 'Fusion', type: 'Skill', energy: 18.52, skillIcon: 'skill:1004402' },
    gains: { RelativeMomentum: 25 }, // estimate
    upgrades: [
      UPGRADE_S2,
    ],
    changes: [{ seq: 3, source: Sequence.S3, concerto: 25, gains: { RelativeMomentum: 100 } }], // once every 25 s (not timed)
  }),
  // Liberation · Critical Protocol
  CriticalProtocol: line('Liberation', 'Skill DMG', {
    data: { multiplier: '522.33%', scaling: 'def', element: 'Fusion', type: 'Liberation', skillIcon: 'skill:1004403' },
    upgrades: [
      {
        seq: 0, id: 'c.mor.er', group: Group.Self, source: Liberation.CriticalProtocol,
        text: 'Crit. Rate and Crit. DMG from Energy Regen over 100%',
        mods: [{ key: Stat.CritRate, value: 0, fromStat: { stat: Stat.EnergyRegen, over: 100, per: 0.5, max: 80 } }, { key: Stat.CritDmg, value: 0, fromStat: { stat: Stat.EnergyRegen, over: 100, per: 1, max: 160 } }],
        label: 'Critical Protocol',
      },
      UPGRADE_S2,
      {
        seq: 5, id: 'c.mor.s5', group: Group.Sequence, source: Sequence.S5,
        text: 'Critical Protocol multiplier +40%',
        mods: [{ key: Mod.MultBonus, value: 40 }],
        label: 'Critical Protocol',
      },
      {
        seq: 6, id: 'c.mor.s6', group: Group.Sequence, source: Sequence.S6,
        text: 'Critical Protocol deals 400% more DMG',
        mods: [{ key: Mod.Amplify, value: 400 }],
        label: 'Critical Protocol',
      },
    ],
  }),
  // Intro · Convergence
  Convergence: line('Intro', 'Skill DMG', {
    data: { multiplier: '202.79%', scaling: 'atk', element: 'Fusion', type: 'Intro', energy: 10, skillIcon: 'skill:1004406' },
    changes: [{ source: Inherent.Blueprint, concerto: 20 }], // once every 20 s (not timed)
    upgrades: [
      UPGRADE_S2,
    ],
  }),
  // Forte · Mass-Energy Equivalence
  SyntonyField: line('Forte', 'Syntony Field DMG', {
    data: { multiplier: '39.77%*5', scaling: 'atk', element: 'Fusion', type: 'Liberation', skillIcon: 'skill:1004407' },
    upgrades: [
      UPGRADE_S2,
    ],
  }),
  HeavyAttackGeopotentialShift: line('Forte', 'Heavy Attack - Geopotential Shift DMG', {
    data: { multiplier: '44.14%+99.02%', scaling: 'atk', element: 'Fusion', type: 'Heavy', concerto: 9.61, energy: 3.01, skillIcon: 'skill:1004407' },
    spends: { RestMassEnergy: 100 }, // needs it full; enters Wide Field Observation Mode
    upgrades: [
      UPGRADE_S2,
    ],
  }),
  HeavyAttackInversion: line('Forte', 'Heavy Attack - Inversion DMG', {
    data: { multiplier: '258.46%', scaling: 'atk', element: 'Fusion', type: 'Heavy', concerto: 11.96, energy: 3.25, skillIcon: 'skill:1004407' },
    spends: { RelativeMomentum: 100 },
    upgrades: [
      UPGRADE_S2,
    ],
  }),
  TuneRuptureResponseParticleJet: line('Forte', 'Tune Rupture Response - Particle Jet DMG', {
    data: { multiplier: '298.22%', scaling: 'atk', element: 'Fusion', type: 'TuneRupture', skillIcon: 'skill:1004407' },
    upgrades: [
      UPGRADE_S2,
      upgrade({
        seq: 5, id: 'c.mor.s5.jet', group: Group.Sequence, source: Sequence.S5,
        text: 'Tune Rupture Response - Particle Jet multiplier +160%',
        mods: [{ key: Mod.MultBonus, value: 160 }],
        label: 'Particle Jet',
      }),
    ],
  }),
};
