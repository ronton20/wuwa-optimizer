import { lineOf, stacks, toggle, upgrade } from '../define';
import { Group, Mod, Stat } from '../../enums';
import { Sequence, Forte, Liberation } from './enums';

const line = lineOf<never>();

// Upgrades on several lines: each line they touch lists them in `upgrades`
const UPGRADE_AFTER = upgrade({
  seq: 0, id: 'c.gal.after', group: Group.Self, source: Forte.DemonHypostasis,
  text: 'Each point of Afterflame: Demon Hypostasis attacks DMG +1.5% (max 60%)',
  condition: stacks('Afterflame', 40),
  mods: [{ key: Stat.AllDmg, value: 1.5 }],
  label: 'Demon Hypostasis attacks',
});
const UPGRADE_LIB = upgrade({
  seq: 0, id: 'c.gal.lib', group: Group.Self, source: Liberation.HellfireAbsolution,
  text: 'After Hellfire Absolution: Demon Hypostasis attack multipliers +85%',
  condition: toggle('After Hellfire Absolution'),
  mods: [{ key: Mod.MultBonus, value: 85 }],
  label: 'Seraphic Execution, Flamewing Verdict, Hellsent Barrage and Purgatory Scourge',
});
const UPGRADE_S1 = upgrade({
  seq: 1, id: 'c.gal.s1', group: Group.Sequence, source: Sequence.S1,
  text: 'Each point of Afterflame: Demon Hypostasis attacks Crit. DMG +2% (max 80%)',
  condition: stacks('Afterflame', 40, { key: 'c.gal.after' }),
  mods: [{ key: Stat.CritDmg, value: 2 }],
  label: 'Demon Hypostasis attacks',
});
const UPGRADE_S5 = upgrade({
  seq: 5, id: 'c.gal.s5', group: Group.Sequence, source: Sequence.S5,
  text: 'Encroach / Ascent of Malice / Ravage multipliers +150%',
  mods: [{ key: Mod.MultBonus, value: 150 }],
  label: 'Encroach, Ascent of Malice and Ravage',
});
const UPGRADE_S6 = upgrade({
  seq: 6, id: 'c.gal.s6', group: Group.Sequence, source: Sequence.S6,
  text: 'Eternal Hypostasis attack multipliers +60%',
  mods: [{ key: Mod.MultBonus, value: 60 }],
  label: 'Seraphic Execution, Flamewing Verdict, Hellsent Barrage and Purgatory Scourge',
});
const UPGRADE_S6AMP = upgrade({
  seq: 6, id: 'c.gal.s6amp', group: Group.Sequence, source: Sequence.S6,
  text: 'Each point of Afterflame: Fusion DMG Amplified by 0.875% (max 35%)',
  condition: stacks('Afterflame', 40, { key: 'c.gal.after' }),
  mods: [{ key: Mod.Amplify, value: 0.875 }],
  label: 'Demon Hypostasis attacks',
});

/**
 * Galbrena's skill lines: every damage line of their kit, by skill. Use them by name: `ref(Skill.X)` in the machine,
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
  // Normal · Slayer's Trigger
  BasicAttackStage1: line('Normal', 'Basic Attack Stage 1 DMG', {
    data: { multiplier: '59.18%', scaling: 'atk', element: 'Fusion', type: 'Heavy', concerto: 1.16, energy: 0.83, skillIcon: 'skill:1004001' },
  }),
  BasicAttackStage2: line('Normal', 'Basic Attack Stage 2 DMG', {
    data: { multiplier: '26.31%+26.31%+78.91%', scaling: 'atk', element: 'Fusion', type: 'Heavy', concerto: 2.59, energy: 1.85, skillIcon: 'skill:1004001' },
  }),
  BasicAttackStage3: line('Normal', 'Basic Attack Stage 3 DMG', {
    data: { multiplier: '28.60%+28.60%+42.89%+42.89%', scaling: 'atk', element: 'Fusion', type: 'Heavy', concerto: 2.8, energy: 2, skillIcon: 'skill:1004001' },
  }),
  BasicAttackStage4: line('Normal', 'Basic Attack Stage 4 DMG', {
    data: { multiplier: '177.86%', scaling: 'atk', element: 'Fusion', type: 'Echo', concerto: 3.48, energy: 2.49, skillIcon: 'skill:1004001' },
  }),
  DodgeCounterBloodForBlood: line('Normal', 'Dodge Counter - Blood for Blood DMG', {
    data: { multiplier: '41.05%+41.05%+61.57%+61.57%', scaling: 'atk', element: 'Fusion', type: 'Heavy', concerto: 2.8, energy: 2, skillIcon: 'skill:1004001' },
  }),
  MidAirAttackAshfallBarragePlungingAttack: line('Normal', 'Mid-air Attack - Ashfall Barrage Plunging Attack DMG', {
    data: { multiplier: '143.15%', scaling: 'atk', element: 'Fusion', type: 'Heavy', concerto: 2.8, energy: 2, skillIcon: 'skill:1004001' },
  }),
  MidAirAttackAshfallBarrageSustainedFire: line('Normal', 'Mid-air Attack - Ashfall Barrage Sustained Fire DMG', {
    data: { multiplier: '26.84%', scaling: 'atk', element: 'Fusion', type: 'Heavy', concerto: 0.53, energy: 0.38, skillIcon: 'skill:1004001' },
  }),
  HeavyAttackVolleyOfDeathStage1: line('Normal', 'Heavy Attack - Volley of Death Stage 1 DMG', {
    data: { multiplier: '53.30%+53.30%', scaling: 'atk', element: 'Fusion', type: 'Heavy', concerto: 2.1, energy: 1.5, skillIcon: 'skill:1004001' },
  }),
  HeavyAttackVolleyOfDeathStage2: line('Normal', 'Heavy Attack - Volley of Death Stage 2 DMG', {
    data: { multiplier: '34.59%*2', scaling: 'atk', element: 'Fusion', type: 'Heavy', concerto: 1.36, energy: 0.98, skillIcon: 'skill:1004001' },
  }),
  HeavyAttackVolleyOfDeathStage3: line('Normal', 'Heavy Attack - Volley of Death Stage 3 DMG', {
    data: { multiplier: '16.77%*3+117.39%', scaling: 'atk', element: 'Fusion', type: 'Echo', concerto: 3.29, energy: 2.37, skillIcon: 'skill:1004001' },
  }),
  // Skill · Edge Transcended
  ResonanceSkillEncroach: line('Skill', 'Resonance Skill - Encroach DMG', {
    data: { multiplier: '10.74%+25.04%', scaling: 'atk', element: 'Fusion', type: 'Heavy', concerto: 2.22, energy: 6.59, skillIcon: 'skill:1004002' },
    upgrades: [
      UPGRADE_S5,
    ],
  }),
  ResonanceSkillAscentOfMalice: line('Skill', 'Resonance Skill - Ascent of Malice DMG', {
    data: { multiplier: '51.57%+51.57%', scaling: 'atk', element: 'Fusion', type: 'Heavy', energy: 14.76, skillIcon: 'skill:1004002' },
    upgrades: [
      UPGRADE_S5,
    ],
  }),
  // Liberation · Hellfire Absolution
  ResonanceLiberationHellfireAbsolution: line('Liberation', 'Resonance Liberation - Hellfire Absolution DMG', {
    data: { multiplier: '110.90%+90.74%*11', scaling: 'atk', element: 'Fusion', type: 'Echo', skillIcon: 'skill:1004003' },
    upgrades: [
      {
        seq: 3, id: 'c.gal.s3', group: Group.Sequence, source: Sequence.S3,
        text: 'Resonance Liberation multiplier +130%',
        mods: [{ key: Mod.MultBonus, value: 130 }],
        label: 'Resonance Liberation',
      },
    ],
  }),
  // Intro · Hellflare Overload
  IntroSkillHellflareOverload: line('Intro', 'Intro Skill - Hellflare Overload DMG', {
    data: { multiplier: '94.12%', scaling: 'atk', element: 'Fusion', type: 'Intro', energy: 10, skillIcon: 'skill:1004006' },
  }),
  // Outro · Ashen Pursuit
  OutroSkill: line('Outro', 'Outro Skill DMG', {
    data: { multiplier: '79.50%*3+556.50%', scaling: 'atk', element: 'Fusion', type: 'Outro', skillIcon: 'skill:1004009' },
  }),
  // Forte · Beyond Threshold
  BasicAttackSeraphicExecutionStage1: line('Forte', 'Basic Attack - Seraphic Execution Stage 1 DMG', {
    data: { multiplier: '58.99%', scaling: 'atk', element: 'Fusion', type: 'Heavy', concerto: 5.54, energy: 1, skillIcon: 'skill:1004007' },
    upgrades: [
      UPGRADE_AFTER,
      UPGRADE_LIB,
      UPGRADE_S1,
      UPGRADE_S6,
      UPGRADE_S6AMP,
    ],
  }),
  BasicAttackSeraphicExecutionStage2: line('Forte', 'Basic Attack - Seraphic Execution Stage 2 DMG', {
    data: { multiplier: '27.84%+27.84%+83.51%', scaling: 'atk', element: 'Fusion', type: 'Heavy', concerto: 6.95, energy: 2, skillIcon: 'skill:1004007' },
    upgrades: [
      UPGRADE_AFTER,
      UPGRADE_LIB,
      UPGRADE_S1,
      UPGRADE_S6,
      UPGRADE_S6AMP,
    ],
  }),
  BasicAttackSeraphicExecutionStage3: line('Forte', 'Basic Attack - Seraphic Execution Stage 3 DMG', {
    data: { multiplier: '24.32%*3+170.21%', scaling: 'atk', element: 'Fusion', type: 'Heavy', concerto: 8.79, energy: 3.34, skillIcon: 'skill:1004007' },
    upgrades: [
      UPGRADE_AFTER,
      UPGRADE_LIB,
      UPGRADE_S1,
      UPGRADE_S6,
      UPGRADE_S6AMP,
    ],
  }),
  BasicAttackSeraphicExecutionStage4: line('Forte', 'Basic Attack - Seraphic Execution Stage 4 DMG', {
    data: { multiplier: '18.15%*3+127.02%', scaling: 'atk', element: 'Fusion', type: 'Echo', concerto: 7.7, energy: 2.56, skillIcon: 'skill:1004007' },
    upgrades: [
      UPGRADE_AFTER,
      UPGRADE_LIB,
      UPGRADE_S1,
      UPGRADE_S6,
      UPGRADE_S6AMP,
    ],
  }),
  BasicAttackSeraphicExecutionStage5: line('Forte', 'Basic Attack - Seraphic Execution Stage 5 DMG', {
    data: { multiplier: '67.28%+156.99%', scaling: 'atk', element: 'Fusion', type: 'Echo', concerto: 8.46, energy: 3.08, skillIcon: 'skill:1004007' },
    upgrades: [
      UPGRADE_AFTER,
      UPGRADE_LIB,
      UPGRADE_S1,
      UPGRADE_S6,
      UPGRADE_S6AMP,
    ],
  }),
  HeavyAttackFlamewingVerdictStage1: line('Forte', 'Heavy Attack - Flamewing Verdict Stage 1 DMG', {
    data: { multiplier: '59.22%+59.22%', scaling: 'atk', element: 'Fusion', type: 'Heavy', concerto: 6.6, energy: 1.74, skillIcon: 'skill:1004007' },
    upgrades: [
      UPGRADE_AFTER,
      UPGRADE_LIB,
      UPGRADE_S1,
      UPGRADE_S6,
      UPGRADE_S6AMP,
    ],
  }),
  HeavyAttackFlamewingVerdictStage2: line('Forte', 'Heavy Attack - Flamewing Verdict Stage 2 DMG', {
    data: { multiplier: '38.35%*2', scaling: 'atk', element: 'Fusion', type: 'Heavy', concerto: 5.86, energy: 1.22, skillIcon: 'skill:1004007' },
    upgrades: [
      UPGRADE_AFTER,
      UPGRADE_LIB,
      UPGRADE_S1,
      UPGRADE_S6,
      UPGRADE_S6AMP,
    ],
  }),
  HeavyAttackFlamewingVerdictStage3: line('Forte', 'Heavy Attack - Flamewing Verdict Stage 3 DMG', {
    data: { multiplier: '17.69%*3+123.77%', scaling: 'atk', element: 'Fusion', type: 'Echo', concerto: 7.64, energy: 2.49, skillIcon: 'skill:1004007' },
    upgrades: [
      UPGRADE_AFTER,
      UPGRADE_LIB,
      UPGRADE_S1,
      UPGRADE_S6,
      UPGRADE_S6AMP,
    ],
  }),
  DodgeCounterPurgatoryScourge: line('Forte', 'Dodge Counter - Purgatory Scourge', {
    data: { multiplier: '32.10%*3+224.70%', scaling: 'atk', element: 'Fusion', type: 'Heavy', concerto: 8.96, energy: 3.45, skillIcon: 'skill:1004007' },
    upgrades: [
      UPGRADE_AFTER,
      UPGRADE_LIB,
      UPGRADE_S1,
      UPGRADE_S6,
      UPGRADE_S6AMP,
    ],
  }),
  MidAirAttackHellsentBarragePlungingAttack: line('Forte', 'Mid-air Attack - Hellsent Barrage Plunging Attack DMG', {
    data: { multiplier: '159.05%', scaling: 'atk', element: 'Fusion', type: 'Heavy', concerto: 2.8, energy: 2, skillIcon: 'skill:1004007' },
    upgrades: [
      UPGRADE_AFTER,
      UPGRADE_LIB,
      UPGRADE_S1,
      UPGRADE_S6,
      UPGRADE_S6AMP,
    ],
  }),
  MidAirAttackHellsentBarrageSustainedFire: line('Forte', 'Mid-air Attack - Hellsent Barrage Sustained Fire DMG', {
    data: { multiplier: '29.83%', scaling: 'atk', element: 'Fusion', type: 'Heavy', concerto: 0.53, energy: 0.38, skillIcon: 'skill:1004007' },
    upgrades: [
      UPGRADE_AFTER,
      UPGRADE_LIB,
      UPGRADE_S1,
      UPGRADE_S6,
      UPGRADE_S6AMP,
    ],
  }),
  ResonanceSkillRavage: line('Forte', 'Resonance Skill - Ravage DMG', {
    data: { multiplier: '10.74%+25.04%', scaling: 'atk', element: 'Fusion', type: 'Heavy', concerto: 2.22, energy: 6.59, skillIcon: 'skill:1004007' },
    upgrades: [
      UPGRADE_AFTER,
      UPGRADE_S1,
      UPGRADE_S5,
      UPGRADE_S6AMP,
    ],
  }),
};
