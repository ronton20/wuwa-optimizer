import { lineOf, toggle, upgrade } from '../define';
import { Group, Mod, Stat } from '../../enums';
import { Sequence, Liberation } from './enums';
import type { ResourceName } from './resources';

const line = lineOf<ResourceName>();

// Upgrades on several lines: each line they touch lists them in `upgrades`
const UPGRADE_CONV = upgrade({
  seq: 0, id: 'c.chisa.conv', group: Group.Self, source: Liberation.WovenMyriadConvergence,
  text: 'After Moment of Nihility, until Sawring - Eradication: Sawring - Blitz / Chainsaw Dodge Counter / Eradication multipliers +120%',
  condition: toggle('In Woven Myriad - Convergence (after Liberation)'),
  mods: [{ key: Mod.MultBonus, value: 120 }],
  label: 'Sawring - Blitz, Chainsaw Dodge Counter and Sawring - Eradication',
});
const UPGRADE_S3 = upgrade({
  seq: 3, id: 'c.chisa.s3', group: Group.Sequence, source: Sequence.S3,
  text: 'Sawring - Blitz / Chainsaw Dodge Counter / Eradication multipliers +120%',
  mods: [{ key: Mod.MultBonus, value: 120 }],
  label: 'Sawring - Blitz and Chainsaw Dodge Counter',
});

/**
 * Chisa's skill lines: every damage line of their kit, by skill. Use them by name: `ref(Skill.X)` in the machine,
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
  // Normal · Reign of Silence
  Stage1: line('Normal', 'Stage 1 DMG', {
    data: { multiplier: '16.71%*2', scaling: 'atk', element: 'Havoc', type: 'Basic', concerto: 1.4, energy: 0.7, gauges: { 0: 4 }, skillIcon: 'skill:1004201' },
  }),
  Stage2: line('Normal', 'Stage 2 DMG', {
    data: { multiplier: '9.55%+19.09%+66.81%', scaling: 'atk', element: 'Havoc', type: 'Basic', concerto: 4, energy: 2, gauges: { 0: 14 }, skillIcon: 'skill:1004201' },
  }),
  DeathSnip: line('Normal', 'Death Snip DMG', {
    data: { multiplier: '29.81%+14.91%+104.34%', scaling: 'atk', element: 'Havoc', type: 'Liberation', concerto: 4.18, energy: 2.09, gauges: { 0: 18 }, skillIcon: 'skill:1004201' },
    seconds: 0.7,
  }),
  DeathSnipAdditional: line('Normal', 'Death Snip Additional DMG', {
    data: { multiplier: '47.78%', scaling: 'atk', element: 'Havoc', type: 'Liberation', concerto: 1.34, energy: 0.67, gauges: { 0: 9 }, skillIcon: 'skill:1004201' },
    seconds: 0.65,
  }),
  ThreadWithdrawn: line('Normal', 'Thread Withdrawn DMG', {
    data: { multiplier: '10.15%*2+47.35%', scaling: 'atk', element: 'Havoc', type: 'Basic', concerto: 2.85, energy: 1.44, gauges: { 0: 16 }, skillIcon: 'skill:1004201' },
  }),
  RendingLunge: line('Normal', 'Rending Lunge DMG', {
    data: { multiplier: '15.11%*4+90.66%', scaling: 'atk', element: 'Havoc', type: 'Basic', concerto: 6.37, energy: 3.19, gauges: { 0: 20 }, skillIcon: 'skill:1004201' },
    seconds: 0.65,
  }),
  HeavyAttack: line('Normal', 'Heavy Attack DMG', {
    data: { multiplier: '35.79%*2', scaling: 'atk', element: 'Havoc', type: 'Heavy', concerto: 3, energy: 1.5, gauges: { 0: 10 }, skillIcon: 'skill:1004201' },
  }),
  MidAirAttack: line('Normal', 'Mid-air Attack DMG', {
    data: { multiplier: '73.96%', scaling: 'atk', element: 'Havoc', type: 'Basic', concerto: 3.1, energy: 1.55, gauges: { 0: 9 }, skillIcon: 'skill:1004201' },
  }),
  SeveredFacet: line('Normal', 'Severed Facet DMG', {
    data: { multiplier: '44.74%*2', scaling: 'atk', element: 'Havoc', type: 'Heavy', concerto: 3.76, energy: 1.88, gauges: { 0: 12 }, skillIcon: 'skill:1004201' },
  }),
  HangingFinality: line('Normal', 'Hanging Finality DMG', {
    data: { multiplier: '11.93%+23.86%*2+59.65%', scaling: 'atk', element: 'Havoc', type: 'Basic', concerto: 5, energy: 2.5, gauges: { 0: 16 }, skillIcon: 'skill:1004201' },
  }),
  DodgeCounter: line('Normal', 'Dodge Counter DMG', {
    data: { multiplier: '23.86%+47.72%+167.01%', scaling: 'atk', element: 'Havoc', type: 'Basic', concerto: 10, energy: 5, gauges: { 0: 23 }, skillIcon: 'skill:1004201' },
  }),
  EyeOfUnravelingRetraction: line('Normal', 'Eye of Unraveling - Retraction DMG', {
    data: { multiplier: '178.93%', scaling: 'atk', element: 'Havoc', type: 'Basic', concerto: 7.5, energy: 2.25, gauges: { 0: 14 }, skillIcon: 'skill:1004201' },
  }),
  // Skill · Fractured Composition
  EyeOfUnraveling: line('Skill', 'Eye of Unraveling DMG', {
    data: { multiplier: '35.79%', scaling: 'atk', element: 'Havoc', type: 'Skill', concerto: 1.5, energy: 0.75, gauges: { 0: 5 }, skillIcon: 'skill:1004202' },
    seconds: 1.1, // ToA: Eye of Unraveling → Liberation press, 3.10 s for Skill + 3 Basics
  }),
  SerratedLoop: line('Skill', 'Serrated Loop DMG', {
    data: { multiplier: '17.45%*8', scaling: 'atk', element: 'Havoc', type: 'Skill', concerto: 5.92, energy: 2.96, skillIcon: 'skill:1004202' },
    seconds: 1.35, // ToA: Serrated Loop → switch, 4.0 s for Serrated Loop, Blitz 2, Blitz 3
  }),
  SerratedLoopHold: line('Skill', 'Serrated Loop Hold DMG', {
    data: { multiplier: '7.46%*16', scaling: 'atk', element: 'Havoc', type: 'Skill', concerto: 5.12, energy: 2.56, skillIcon: 'skill:1004202' },
  }),
  // Liberation · Moment of Nihility
  MomentOfNihility: line('Liberation', 'Skill DMG', {
    data: { multiplier: '954.29%', scaling: 'atk', element: 'Havoc', type: 'Liberation', skillIcon: 'skill:1004203' },
    gains: { RingOfChainsaw: 40 },
    upgrades: [
      {
        seq: 5, id: 'c.chisa.s5', group: Group.Sequence, source: Sequence.S5,
        text: 'Moment of Nihility DMG Bonus +100%',
        mods: [{ key: Stat.LiberationDmg, value: 100 }],
        label: 'Resonance Liberation',
      },
    ],
  }),
  // Intro · Reverberance - Return
  ReverberanceReturn: line('Intro', 'Skill DMG', {
    data: { multiplier: '95.43%', scaling: 'atk', element: 'Havoc', type: 'Intro', energy: 10, skillIcon: 'skill:1004206' },
    gains: { RingOfChainsaw: 20 },
  }),
  // Forte · Sight of Unraveling - Oblivion
  SawringBlitzStage1: line('Forte', 'Sawring - Blitz Stage 1 DMG', {
    data: { multiplier: '11.49%*6', scaling: 'atk', element: 'Havoc', type: 'Liberation', concerto: 1.98, energy: 1.02, gauges: { 0: -18, 2: 18 }, skillIcon: 'skill:1004207' },
    upgrades: [
      UPGRADE_CONV,
      UPGRADE_S3,
    ],
  }),
  SawringBlitzStage2: line('Forte', 'Sawring - Blitz Stage 2 DMG', {
    data: { multiplier: '10.64%*8', scaling: 'atk', element: 'Havoc', type: 'Liberation', concerto: 2.4, energy: 1.2, gauges: { 0: -16, 2: 16 }, skillIcon: 'skill:1004207' },
    seconds: 1.35, // with its Discordance
    upgrades: [
      UPGRADE_CONV,
      UPGRADE_S3,
    ],
  }),
  SawringBlitzStage2Hold: line('Forte', 'Sawring - Blitz Stage 2 Hold DMG', {
    data: { multiplier: '10.64%*10', scaling: 'atk', element: 'Havoc', type: 'Liberation', concerto: 3, energy: 1.5, gauges: { 0: -20, 2: 20 }, skillIcon: 'skill:1004207' },
    upgrades: [
      UPGRADE_CONV,
      UPGRADE_S3,
    ],
  }),
  SawringBlitzStage2Discordance: line('Forte', 'Sawring - Blitz Stage 2: Discordance DMG', {
    data: { multiplier: '3.58%*3', scaling: 'atk', element: 'Havoc', type: 'Liberation', concerto: 0.3, energy: 0.15, gauges: { 0: -3, 2: 3 }, skillIcon: 'skill:1004207' },
    upgrades: [
      UPGRADE_CONV,
      UPGRADE_S3,
    ],
  }),
  SawringBlitzStage3: line('Forte', 'Sawring - Blitz Stage 3 DMG', {
    data: { multiplier: '15.98%*8', scaling: 'atk', element: 'Havoc', type: 'Liberation', concerto: 3.6, energy: 1.84, gauges: { 0: -24, 2: 24 }, skillIcon: 'skill:1004207' },
    seconds: 1.3, // with its Falltone
    upgrades: [
      UPGRADE_CONV,
      UPGRADE_S3,
    ],
  }),
  SawringBlitzStage3Hold: line('Forte', 'Sawring - Blitz Stage 3 Hold DMG', {
    data: { multiplier: '15.98%*6', scaling: 'atk', element: 'Havoc', type: 'Liberation', concerto: 2.7, energy: 1.38, gauges: { 0: -18, 2: 18 }, skillIcon: 'skill:1004207' },
    upgrades: [
      UPGRADE_CONV,
      UPGRADE_S3,
    ],
  }),
  SawringBlitzStage3Falltone: line('Forte', 'Sawring - Blitz Stage 3: Falltone DMG', {
    data: { multiplier: '3.58%*3', scaling: 'atk', element: 'Havoc', type: 'Liberation', concerto: 0.3, energy: 0.15, gauges: { 0: -3, 2: 3 }, skillIcon: 'skill:1004207' },
    upgrades: [
      UPGRADE_CONV,
      UPGRADE_S3,
    ],
  }),
  ChainsawModeDodgeCounter: line('Forte', 'Chainsaw Mode - Dodge Counter DMG', {
    data: { multiplier: '10.64%*8', scaling: 'atk', element: 'Havoc', type: 'Liberation', concerto: 2.4, energy: 1.2, gauges: { 0: -16, 2: 16 }, skillIcon: 'skill:1004207' },
    upgrades: [
      UPGRADE_CONV,
      UPGRADE_S3,
    ],
  }),
  ChainsawModeDodgeCounterHold: line('Forte', 'Chainsaw Mode - Dodge Counter Hold DMG', {
    data: { multiplier: '10.64%*10', scaling: 'atk', element: 'Havoc', type: 'Liberation', concerto: 3, energy: 1.5, gauges: { 0: -20, 2: 20 }, skillIcon: 'skill:1004207' },
    upgrades: [
      UPGRADE_CONV,
      UPGRADE_S3,
    ],
  }),
  SawringEradication: line('Forte', 'Sawring - Eradication DMG', {
    data: { multiplier: '51.54%+206.13%', scaling: 'atk', element: 'Havoc', type: 'Liberation', concerto: 4.8, energy: 22.4, skillIcon: 'skill:1004207' },
    upgrades: [
      UPGRADE_CONV,
      UPGRADE_S3,
    ],
  }),
};
