import { lineOf } from '../define';
import { Group, NegativeStatus, Stat } from '../../enums';
import { Inherent, Sequence } from './enums';
import type { ResourceName } from './resources';

const line = lineOf<ResourceName>();

/**
 * Ciaccona's skill lines: every damage line of their kit, by skill. Use them by name: `ref(Skill.X)` in the machine,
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
  // Normal · Quadruple Time Steps
  Stage1: line('Normal', 'Stage 1 DMG', {
    data: { multiplier: '57.06%', scaling: 'atk', element: 'Aero', type: 'Basic', concerto: 2.8, energy: 0.88, skillIcon: 'skill:1003401' },
  }),
  Stage2: line('Normal', 'Stage 2 DMG', {
    data: { multiplier: '48.91%+24.46%*2+65.21%', scaling: 'atk', element: 'Aero', type: 'Basic', concerto: 8, energy: 2.51, skillIcon: 'skill:1003401' },
  }),
  Stage3: line('Normal', 'Stage 3 DMG', {
    data: { multiplier: '33.02%*4', scaling: 'atk', element: 'Aero', type: 'Basic', concerto: 6.48, energy: 2.04, skillIcon: 'skill:1003401' },
    seconds: 0.4, // ToA: switch → Resonance Skill, 3.45 s for Intro, Stage 3, 4, jump, Mid-air 1, 2, Stage 4 (cancels throughout)
  }),
  Stage4: line('Normal', 'Stage 4 DMG', {
    data: { multiplier: '61.14%*4', scaling: 'atk', element: 'Aero', type: 'Basic', concerto: 12, energy: 3.76, skillIcon: 'skill:1003401' },
    inflicts: { status: NegativeStatus.AeroErosion, stacks: 1 },
    gains: { MusicalEssence: 1 },
    changes: [{ seq: 3, source: Sequence.S3, gains: { MusicalEssence: 1 } }],
    seconds: 0.4,
  }),
  HeavyAttack: line('Normal', 'Heavy Attack DMG', {
    data: { multiplier: '107.60%', scaling: 'atk', element: 'Aero', type: 'Heavy', concerto: 5.28, energy: 1.65, skillIcon: 'skill:1003401' },
  }),
  AimedShot: line('Normal', 'Aimed Shot DMG', {
    data: { multiplier: '32.61%', scaling: 'atk', element: 'Aero', type: 'Heavy', concerto: 1.6, energy: 0.5, skillIcon: 'skill:1003401' },
  }),
  FullyChargedAimedShot: line('Normal', 'Fully Charged Aimed Shot DMG', {
    data: { multiplier: '73.37%', scaling: 'atk', element: 'Aero', type: 'Heavy', concerto: 3.6, energy: 1.13, skillIcon: 'skill:1003401' },
  }),
  MidAirAttackStage1: line('Normal', 'Mid-air Attack Stage 1 DMG', {
    data: { multiplier: '55.43%*2', scaling: 'atk', element: 'Aero', type: 'Basic', concerto: 5.44, energy: 1.7, skillIcon: 'skill:1003401' },
    seconds: 0.6,
  }),
  MidAirAttackStage2: line('Normal', 'Mid-air Attack Stage 2 DMG', {
    data: { multiplier: '24.46%*4', scaling: 'atk', element: 'Aero', type: 'Basic', concerto: 4.8, energy: 1.52, skillIcon: 'skill:1003401' },
    seconds: 0.65,
  }),
  DodgeCounter: line('Normal', 'Dodge Counter DMG', {
    data: { multiplier: '57.17%*4', scaling: 'atk', element: 'Aero', type: 'Basic', concerto: 6.48, energy: 2.04, skillIcon: 'skill:1003401' },
  }),
  // Skill · Harmonic Allegro
  HarmonicAllegro: line('Skill', 'Skill DMG', {
    data: { multiplier: '40.39%*4', scaling: 'atk', element: 'Aero', type: 'Skill', energy: 9.6, skillIcon: 'skill:1003402' },
    inflicts: { status: NegativeStatus.AeroErosion, stacks: 1 },
    seconds: 0.8, // ToA: Resonance Skill → Liberation press, 1.7 s for Skill + Quadruple Downbeat
  }),
  // Liberation · Singer's Triple Cadenza
  ImprovisedSymphonicPoemSkill: line('Liberation', 'Improvised Symphonic Poem Skill DMG', {
    data: { multiplier: '1100.42%', scaling: 'atk', element: 'Aero', type: 'Liberation', skillIcon: 'skill:1003403' },
  }),
  SymphonicPoemTonic: line('Liberation', 'Symphonic Poem: Tonic DMG', {
    data: { multiplier: '6.12%*20', scaling: 'atk', element: 'Aero', type: 'Liberation', skillIcon: 'skill:1003403' },
    inflicts: { status: NegativeStatus.AeroErosion, stacks: 1 },
  }),
  S6UnendingCadence: line('Liberation', 'S6 · Unending Cadence DMG', {
    data: { multiplier: '220%', scaling: 'atk', element: 'Aero', type: 'Liberation', skillIcon: 'skill:1003403' },
  }),
  // Intro · Roaming with the Wind
  RoamingWithTheWind: line('Intro', 'Skill DMG', {
    data: { multiplier: '189.11%', scaling: 'atk', element: 'Aero', type: 'Intro', energy: 10, skillIcon: 'skill:1003406' },
    inflicts: { status: NegativeStatus.AeroErosion, stacks: 1 },
    gains: { MusicalEssence: 1 },
  }),
  // Forte · Symphony of Wind and Verse
  QuadrupleDownbeat: line('Forte', 'Quadruple Downbeat DMG', {
    data: { multiplier: '31.41%*10+314.03%', scaling: 'atk', element: 'Aero', type: 'Heavy', energy: 14.97, skillIcon: 'skill:1003407' },
    inflicts: { status: NegativeStatus.AeroErosion, stacks: 1 },
    spends: { MusicalEssence: 3 },
    seconds: 0.9,
    upgrades: [
      {
        seq: 0, id: 'c.cia.rinascita', group: Group.Self, source: Inherent.WindsOfRinascita,
        text: 'Quadruple Downbeat DMG +30%',
        mods: [{ key: Stat.AllDmg, value: 30 }],
        label: 'Heavy Attack - Quadruple Downbeat',
      },
      {
        seq: 4, id: 'c.cia.s4', group: Group.Sequence, source: Sequence.S4,
        text: 'Quadruple Downbeat ignores 45% DEF',
        mods: [{ key: Stat.DefIgnore, value: 45 }],
        label: 'Heavy Attack - Quadruple Downbeat',
      },
    ],
  }),
};
