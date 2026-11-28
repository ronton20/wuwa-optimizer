import { lineOf } from '../define';
import { NegativeStatus } from '../../enums';

const line = lineOf<never>();

/**
 * Phoebe's skill lines: every damage line of their kit, by skill. Use them by name: `ref(Skill.X)` in the machine,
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
  // Normal · O Come Divine Light
  Stage1: line('Normal', 'Stage 1 DMG', {
    data: { multiplier: '29.53%', scaling: 'atk', element: 'Spectro', type: 'Basic', concerto: 1.99, energy: 1, skillIcon: 'skill:1003001' },
  }),
  Stage2: line('Normal', 'Stage 2 DMG', {
    data: { multiplier: '22.37%+27.34%', scaling: 'atk', element: 'Spectro', type: 'Basic', concerto: 2.67, energy: 1.34, skillIcon: 'skill:1003001' },
  }),
  Stage3: line('Normal', 'Stage 3 DMG', {
    data: { multiplier: '14.24%*8', scaling: 'atk', element: 'Spectro', type: 'Basic', concerto: 5.84, energy: 2.96, skillIcon: 'skill:1003001' },
  }),
  HeavyAttack: line('Normal', 'Heavy Attack DMG', {
    data: { multiplier: '41.35%*4', scaling: 'atk', element: 'Spectro', type: 'Heavy', concerto: 5.56, energy: 2.8, skillIcon: 'skill:1003001' },
  }),
  MidAirAttack: line('Normal', 'Mid-air Attack DMG', {
    data: { multiplier: '46.23%*2', scaling: 'atk', element: 'Spectro', type: 'Basic', concerto: 6, energy: 3, skillIcon: 'skill:1003001' },
  }),
  DodgeCounter: line('Normal', 'Dodge Counter DMG', {
    data: { multiplier: '21.58%*8', scaling: 'atk', element: 'Spectro', type: 'Basic', concerto: 8.88, energy: 4.48, skillIcon: 'skill:1003001' },
  }),
  ChamuelsStarDodgeCounter: line('Normal', "Chamuel's Star: Dodge Counter DMG", {
    data: { multiplier: '43.84%*6', scaling: 'atk', element: 'Spectro', type: 'Basic', concerto: 8.82, energy: 4.44, skillIcon: 'skill:1003001' },
  }),
  // Skill · To Where Light Shines
  ToWhereLightShines: line('Skill', 'Skill DMG', {
    data: { multiplier: '62.63%*2', scaling: 'atk', element: 'Spectro', type: 'Skill', concerto: 2.28, energy: 1.14, skillIcon: 'skill:1003002' },
  }),
  RingOfMirrorsRefractedHolyLight: line('Skill', 'Ring of Mirrors: Refracted Holy Light DMG', {
    data: { multiplier: '14.92%*2', scaling: 'atk', element: 'Spectro', type: 'Basic', skillIcon: 'skill:1003002' },
  }),
  ChamuelsStarStage1: line('Skill', "Chamuel's Star: Stage 1 DMG", {
    data: { multiplier: '59.35%', scaling: 'atk', element: 'Spectro', type: 'Basic', concerto: 1.99, energy: 1, skillIcon: 'skill:1003002' },
  }),
  ChamuelsStarStage2: line('Skill', "Chamuel's Star: Stage 2 DMG", {
    data: { multiplier: '39.77%*2', scaling: 'atk', element: 'Spectro', type: 'Basic', concerto: 2.68, energy: 1.34, skillIcon: 'skill:1003002' },
  }),
  ChamuelsStarStage3: line('Skill', "Chamuel's Star: Stage 3 DMG", {
    data: { multiplier: '28.93%*6', scaling: 'atk', element: 'Spectro', type: 'Basic', concerto: 5.82, energy: 2.94, skillIcon: 'skill:1003002' },
  }),
  // Liberation · Dawn of Enlightenment
  DawnOfEnlightenment: line('Liberation', 'Skill DMG', {
    data: { multiplier: '401.60%', scaling: 'atk', element: 'Spectro', type: 'Liberation', skillIcon: 'skill:1003003' },
  }),
  // Intro · Golden Grace
  GoldenGrace: line('Intro', 'Skill DMG', {
    data: { multiplier: '198.81%', scaling: 'atk', element: 'Spectro', type: 'Intro', energy: 10, skillIcon: 'skill:1003006' },
  }),
  // Outro · Attentive Heart
  AttentiveHeart: line('Outro', 'Attentive Heart DMG', {
    data: { multiplier: '528.41%', scaling: 'atk', element: 'Spectro', type: 'Outro', skillIcon: 'skill:1003009' },
  }),
  // Forte · Radiant Invocation
  AbsolutionLitany: line('Forte', 'Absolution Litany DMG', {
    data: { multiplier: '638.19%', scaling: 'atk', element: 'Spectro', type: 'Heavy', energy: 10, skillIcon: 'skill:1003007' },
    inflicts: { status: NegativeStatus.SpectroFrazzle, stacks: 1 },
  }),
  UtterConfession: line('Forte', 'Utter Confession DMG', {
    data: { multiplier: '187.88%', scaling: 'atk', element: 'Spectro', type: 'Skill', energy: 18, skillIcon: 'skill:1003007' },
    inflicts: { status: NegativeStatus.SpectroFrazzle, stacks: 1 },
  }),
  HeavyAttackStarflash: line('Forte', 'Heavy Attack: Starflash DMG', {
    data: { multiplier: '82.69%*3', scaling: 'atk', element: 'Spectro', type: 'Heavy', concerto: 4.14, energy: 4.59, skillIcon: 'skill:1003007' },
  }),
};
