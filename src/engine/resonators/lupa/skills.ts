import { lineOf, upgrade } from '../define';
import { Group, Mod, Stat } from '../../enums';
import { Sequence } from './enums';

const line = lineOf<never>();

// Upgrades on several lines: each line they touch lists them in `upgrades`
const UPGRADE_S6 = upgrade({
  seq: 6, id: 'c.lupa.s6', group: Group.Sequence, source: Sequence.S6,
  text: 'Dance With the Wolf: Climax / Nowhere to Run! ignore 30% DEF',
  mods: [{ key: Stat.DefIgnore, value: 30 }],
  label: 'Climax and Nowhere to Run!',
});

/**
 * Lupa's skill lines: every damage line of their kit, by skill. Use them by name: `ref(Skill.X)` in the machine,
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
  // Normal · Flaming Star
  Stage1: line('Normal', 'Stage 1 DMG', {
    data: { multiplier: '22.52%+22.52%+45.04%', scaling: 'atk', element: 'Fusion', type: 'Basic', concerto: 2.68, energy: 1.35, skillIcon: 'skill:1003601' },
  }),
  Stage2: line('Normal', 'Stage 2 DMG', {
    data: { multiplier: '90.08%', scaling: 'atk', element: 'Fusion', type: 'Basic', concerto: 2.67, energy: 1.34, skillIcon: 'skill:1003601' },
  }),
  Stage3: line('Normal', 'Stage 3 DMG', {
    data: { multiplier: '78.84%+13.14%*6', scaling: 'atk', element: 'Fusion', type: 'Basic', concerto: 4.68, energy: 2.37, skillIcon: 'skill:1003601' },
  }),
  Stage4: line('Normal', 'Stage 4 DMG', {
    data: { multiplier: '73.87%+73.87%+49.25%*2', scaling: 'atk', element: 'Fusion', type: 'Basic', concerto: 7.3, energy: 3.66, skillIcon: 'skill:1003601' },
  }),
  HeavyAttack: line('Normal', 'Heavy Attack', {
    data: { multiplier: '56.36%+56.36%', scaling: 'atk', element: 'Fusion', type: 'Heavy', concerto: 3.34, energy: 1.68, skillIcon: 'skill:1003601' },
  }),
  HeavyAttackWolfsGnawing: line('Normal', "Heavy Attack - Wolf's Gnawing DMG", {
    data: { multiplier: '56.11%+56.11%', scaling: 'atk', element: 'Fusion', type: 'Heavy', concerto: 10, energy: 1.66, skillIcon: 'skill:1003601' },
  }),
  HeavyAttackWolfsClaw: line('Normal', "Heavy Attack - Wolf's Claw DMG", {
    data: { multiplier: '72.15%+18.04%*4+96.19%', scaling: 'atk', element: 'Fusion', type: 'Heavy', concerto: 10, energy: 3.58, skillIcon: 'skill:1003601' },
  }),
  MidAirAttackStage1: line('Normal', 'Mid-air Attack Stage 1 DMG', {
    data: { multiplier: '76.73%', scaling: 'atk', element: 'Fusion', type: 'Basic', concerto: 2.27, energy: 1.14, skillIcon: 'skill:1003601' },
  }),
  MidAirAttackStage2: line('Normal', 'Mid-air Attack Stage 2 DMG', {
    data: { multiplier: '77.23%+19.31%*4', scaling: 'atk', element: 'Fusion', type: 'Basic', concerto: 4.61, energy: 2.31, skillIcon: 'skill:1003601' },
  }),
  MidAirAttackStage3: line('Normal', 'Mid-air Attack Stage 3 DMG', {
    data: { multiplier: '28.48%+28.48%', scaling: 'atk', element: 'Fusion', type: 'Basic', concerto: 1.7, energy: 0.86, skillIcon: 'skill:1003601' },
  }),
  MidAirAttackFirestrike: line('Normal', 'Mid-air Attack - Firestrike DMG', {
    data: { multiplier: '28.48%+28.48%', scaling: 'atk', element: 'Fusion', type: 'Basic', concerto: 1.7, energy: 0.86, skillIcon: 'skill:1003601' },
  }),
  PlungingAttack: line('Normal', 'Plunging Attack DMG', {
    data: { multiplier: '26.20%+52.39%+26.20%', scaling: 'atk', element: 'Fusion', type: 'Basic', concerto: 3.11, energy: 1.56, skillIcon: 'skill:1003601' },
  }),
  BasicAttackStarfall: line('Normal', 'Basic Attack - Starfall DMG', {
    data: { multiplier: '12.65%*4+118.06%', scaling: 'atk', element: 'Fusion', type: 'Basic', concerto: 5.02, energy: 2.51, skillIcon: 'skill:1003601' },
  }),
  DodgeCounter: line('Normal', 'Dodge Counter DMG', {
    data: { multiplier: '34.18%*4+136.72%', scaling: 'atk', element: 'Fusion', type: 'Basic', concerto: 8.13, energy: 4.07, skillIcon: 'skill:1003601' },
  }),
  // Skill · Shewolf's Hunt
  SkillSkillDamage: line('Skill', 'Skill Damage', {
    data: { multiplier: '140.77%', scaling: 'atk', element: 'Fusion', type: 'Skill', concerto: 4.17, energy: 2.09, skillIcon: 'skill:1003602' },
  }),
  FeralFang: line('Skill', 'Feral Fang DMG', {
    data: { multiplier: '313.61%', scaling: 'atk', element: 'Fusion', type: 'Skill', energy: 13.67, skillIcon: 'skill:1003602' },
  }),
  // Liberation · Fire-Kissed Glory
  LiberationSkillDamage: line('Liberation', 'Skill Damage', {
    data: { multiplier: '820.44%', scaling: 'atk', element: 'Fusion', type: 'Liberation', skillIcon: 'skill:1003603' },
    upgrades: [
      {
        seq: 6, id: 'c.lupa.s6lib', group: Group.Sequence, source: Sequence.S6,
        text: 'Fire-Kissed Glory ignores 30% DEF',
        mods: [{ key: Stat.DefIgnore, value: 30 }],
        label: 'Fire-Kissed Glory',
      },
    ],
  }),
  Foebreaker: line('Liberation', 'Foebreaker DMG', {
    data: { multiplier: '304.46%', scaling: 'atk', element: 'Fusion', type: 'Skill', concerto: 20, skillIcon: 'skill:1003603' },
  }),
  // Intro · Try Focusing, Eh?
  IntroSkillDamage: line('Intro', 'Skill Damage', {
    data: { multiplier: '29.76%+42.16%*4', scaling: 'atk', element: 'Fusion', type: 'Intro', energy: 10.02, skillIcon: 'skill:1003606' },
  }),
  NowhereToRun: line('Intro', 'Nowhere to Run! DMG', {
    data: { multiplier: '793.57%+49.60%*4', scaling: 'atk', element: 'Fusion', type: 'Liberation', energy: 10, skillIcon: 'skill:1003606' },
    upgrades: [
      {
        seq: 3, id: 'c.lupa.s3', group: Group.Sequence, source: Sequence.S3,
        text: 'Nowhere to Run! multiplier +100%',
        mods: [{ key: Mod.MultBonus, value: 100 }],
        label: 'Nowhere to Run!',
      },
      UPGRADE_S6,
    ],
  }),
  // Forte · Ignis Lupa
  DanceWithTheWolf: line('Forte', 'Dance With the Wolf DMG', {
    data: { multiplier: '56.02%+42.02%*4+336.11%', scaling: 'atk', element: 'Fusion', type: 'Liberation', concerto: 15.02, energy: 30, skillIcon: 'skill:1003607' },
  }),
  DanceWithTheWolfClimax: line('Forte', 'Dance With the Wolf: Climax DMG', {
    data: { multiplier: '75.63%+56.72%*4+453.75%', scaling: 'atk', element: 'Fusion', type: 'Liberation', concerto: 30, energy: 30, skillIcon: 'skill:1003607' },
    upgrades: [
      {
        seq: 4, id: 'c.lupa.s4', group: Group.Sequence, source: Sequence.S4,
        text: 'Dance With the Wolf: Climax multiplier +125%',
        mods: [{ key: Mod.MultBonus, value: 125 }],
        label: 'Dance With the Wolf: Climax',
      },
      UPGRADE_S6,
    ],
  }),
  SetTheArenaAblaze: line('Forte', 'Set the Arena Ablaze DMG', {
    data: { multiplier: '42.35%+169.40%', scaling: 'atk', element: 'Fusion', type: 'Skill', skillIcon: 'skill:1003607' },
  }),
};
