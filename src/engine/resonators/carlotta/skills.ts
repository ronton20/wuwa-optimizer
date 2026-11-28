import { lineOf, toggle, upgrade } from '../define';
import { Group, Mod } from '../../enums';
import { Sequence, Forte } from './enums';

const line = lineOf<never>();

// Upgrades on several lines: each line they touch lists them in `upgrades`
const UPGRADE_BOW = upgrade({
  seq: 0, id: 'c.carl.bow', group: Group.Self, source: Forte.FinalBow,
  text: 'Final Bow: Era of New Wave / Death Knell / Fatal Finale multipliers +80%',
  condition: toggle('Final Bow (full Substance)'),
  mods: [{ key: Mod.MultBonus, value: 80 }],
  label: 'Resonance Liberation',
});
const UPGRADE_S3 = upgrade({
  seq: 3, id: 'c.carl.s3', group: Group.Sequence, source: Sequence.S3,
  text: 'Art of Violence / Chromatic Splendor multipliers +93%',
  mods: [{ key: Mod.MultBonus, value: 93 }],
  label: 'Resonance Skill',
});

/**
 * Carlotta's skill lines: every damage line of their kit, by skill. Use them by name: `ref(Skill.X)` in the machine,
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
  // Normal · Silent Execution
  BasicAttackStage1: line('Normal', 'Basic Attack Stage 1', {
    data: { multiplier: '54.08%', scaling: 'atk', element: 'Glacio', type: 'Basic', concerto: 1.6, energy: 0.8, skillIcon: 'skill:1002801' },
  }),
  BasicAttackStage2: line('Normal', 'Basic Attack Stage 2', {
    data: { multiplier: '39.55%+39.55%+52.73%', scaling: 'atk', element: 'Glacio', type: 'Basic', concerto: 3.9, energy: 1.96, skillIcon: 'skill:1002801' },
  }),
  NecessaryMeasuresStage1: line('Normal', 'Necessary Measures Stage 1 DMG', {
    data: { multiplier: '65.91%', scaling: 'atk', element: 'Glacio', type: 'Basic', concerto: 1.95, energy: 0.98, skillIcon: 'skill:1002801' },
  }),
  NecessaryMeasuresStage2: line('Normal', 'Necessary Measures Stage 2 DMG', {
    data: { multiplier: '60.08%+73.43%', scaling: 'atk', element: 'Glacio', type: 'Basic', concerto: 3.96, energy: 1.98, skillIcon: 'skill:1002801' },
  }),
  NecessaryMeasuresStage3: line('Normal', 'Necessary Measures Stage 3 DMG', {
    data: { multiplier: '139.93%+23.33%*4', scaling: 'atk', element: 'Glacio', type: 'Basic', concerto: 6.9, energy: 3.47, skillIcon: 'skill:1002801' },
  }),
  HeavyAttack: line('Normal', 'Heavy Attack DMG', {
    data: { multiplier: '22.82%*2+22.82%*2+60.84%', scaling: 'atk', element: 'Glacio', type: 'Heavy', concerto: 4.52, energy: 2.26, skillIcon: 'skill:1002801' },
  }),
  ContainmentTactics: line('Normal', 'Containment Tactics DMG', {
    data: { multiplier: '34.23%*2+34.23%*2+91.26%', scaling: 'atk', element: 'Glacio', type: 'Heavy', energy: 2.26, skillIcon: 'skill:1002801' },
  }),
  MidAirAttack: line('Normal', 'Mid-air Attack DMG', {
    data: { multiplier: '104.78%', scaling: 'atk', element: 'Glacio', type: 'Basic', concerto: 6, energy: 3, skillIcon: 'skill:1002801' },
  }),
  CustomaryGreetings: line('Normal', 'Customary Greetings DMG', {
    data: { multiplier: '107.99%+131.99%', scaling: 'atk', element: 'Glacio', type: 'Basic', concerto: 4.2, energy: 2.11, skillIcon: 'skill:1002801' },
  }),
  DodgeCounter: line('Normal', 'Dodge Counter DMG', {
    data: { multiplier: '103.77%+137.55%', scaling: 'atk', element: 'Glacio', type: 'Basic', concerto: 7.15, energy: 3.58, skillIcon: 'skill:1002801' },
  }),
  // Skill · Art of Violence
  ArtOfViolence: line('Skill', 'Skill DMG', {
    data: { multiplier: '144.11%+144.11%', scaling: 'atk', element: 'Glacio', type: 'Skill', energy: 2, skillIcon: 'skill:1002802' },
    upgrades: [
      UPGRADE_S3,
    ],
  }),
  ChromaticSplendor: line('Skill', 'Chromatic Splendor DMG', {
    data: { multiplier: '112.73%+112.73%+338.18%', scaling: 'atk', element: 'Glacio', type: 'Skill', energy: 3, skillIcon: 'skill:1002802' },
    upgrades: [
      UPGRADE_S3,
    ],
  }),
  // Liberation · Era of New Wave
  EraOfNewWave: line('Liberation', 'Skill DMG', {
    data: { multiplier: '402.71%', scaling: 'atk', element: 'Glacio', type: 'Skill', skillIcon: 'skill:1002803' },
    upgrades: [
      UPGRADE_BOW,
    ],
  }),
  DeathKnell: line('Liberation', 'Death Knell DMG', {
    data: { multiplier: '183.64%+14.50%*4', scaling: 'atk', element: 'Glacio', type: 'Skill', energy: 5, skillIcon: 'skill:1002803' },
    upgrades: [
      UPGRADE_BOW,
      {
        seq: 6, id: 'c.carl.s6', group: Group.Sequence, source: Sequence.S6,
        text: 'Death Knell multiplier +186.6%',
        mods: [{ key: Mod.MultBonus, value: 186.6 }],
        label: 'Death Knell',
      },
    ],
  }),
  FatalFinale: line('Liberation', 'Fatal Finale DMG', {
    data: { multiplier: '644.33%', scaling: 'atk', element: 'Glacio', type: 'Skill', skillIcon: 'skill:1002803' },
    upgrades: [
      UPGRADE_BOW,
      {
        seq: 2, id: 'c.carl.s2', group: Group.Sequence, source: Sequence.S2,
        text: 'Fatal Finale multiplier +126%',
        mods: [{ key: Mod.MultBonus, value: 126 }],
        label: 'Fatal Finale',
      },
    ],
  }),
  // Intro · Wintertime Aria
  WintertimeAria: line('Intro', 'Skill DMG', {
    data: { multiplier: '178.93%+59.65%*2', scaling: 'atk', element: 'Glacio', type: 'Intro', energy: 10, skillIcon: 'skill:1002806' },
  }),
  // Outro · Closing Remark
  ClosingRemark: line('Outro', 'Closing Remark DMG', {
    data: { multiplier: '794.2%', scaling: 'atk', element: 'Glacio', type: 'Outro', skillIcon: 'skill:1002809' },
  }),
  S3AdelanteCortadoSpinningInGrace: line('Outro', 'S3 · Adelante, Cortado, Spinning in Grace DMG', {
    data: { multiplier: '1032.18%', scaling: 'atk', element: 'Glacio', type: 'Outro', skillIcon: 'skill:1002809' },
  }),
  // Forte · Lethal Repertoire
  ImminentOblivion: line('Forte', 'Imminent Oblivion DMG', {
    data: { multiplier: '66.83%*5+501.21%', scaling: 'atk', element: 'Glacio', type: 'Skill', energy: 17, skillIcon: 'skill:1002807' },
    upgrades: [
      {
        seq: 5, id: 'c.carl.s5', group: Group.Sequence, source: Sequence.S5,
        text: 'Imminent Oblivion multiplier +47%',
        mods: [{ key: Mod.MultBonus, value: 47 }],
        label: 'Imminent Oblivion',
      },
    ],
  }),
};
