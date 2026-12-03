import { lineOf, stacks, toggle, upgrade, type Shift } from '../define';
import { Group, Mod, Stat, Tune } from '../../enums';
import { Forte, Inherent, Intro, Sequence, When } from './enums';
import type { ResourceName } from './resources';

// every skill of hers inflicts Tune Strain - Shifting on hit (her TuneBreak text)
const SHIFTS: Shift[] = [{ state: Tune.StrainShifting }];
const line = lineOf<ResourceName>();

export const mindlockBonus = Array.from({ length: 26 }, (_, n) => 2 * n + 5 * Math.min(n, 7));
// Upgrades on several lines: each line they touch lists them in `upgrades`
const UPGRADE_MINDLOCK = upgrade({
  seq: 0, id: 'c.qing.mindlock', group: Group.Self, source: Inherent.ToKnowToBanish,
  text: '2% more DMG per Mindlock stack (+5% each for the first 7)',
  condition: stacks('Mindlock stacks', 15),
  mods: [{ key: Mod.Amplify, value: 0, byStacks: mindlockBonus }],
  label: 'Heavy Attack - Stringblade and Ephemeral Transcendence hits',
});
const UPGRADE_ET = upgrade({
  seq: 0, id: 'c.qing.et', group: Group.Self, source: Forte.EphemeralTranscendence,
  text: 'Before Heaven’s Reckoning is ready: Ephemeral Transcendence Basic / Dodge Counter multipliers +100%',
  condition: toggle('Heaven’s Reckoning not ready yet'),
  mods: [{ key: Mod.MultBonus, value: 100 }],
  label: 'Ephemeral Transcendence Basic Attack and Dodge Counter',
});
const UPGRADE_S6 = upgrade({
  seq: 6, id: 'c.qing.s6', group: Group.Sequence, source: Sequence.S6CleanseThisTarnishedAge,
  text: 'Stringblade / Heaven\'s Reckoning / Billows: targets take 40% more DMG',
  mods: [{ key: Mod.Amplify, value: 40 }],
  label: 'Stringblade, Heaven\'s Reckoning and Billows Beneath Heaven',
});

/**
 * Qingxiao's skill lines: every damage line of their kit, by skill. Use them by name: `ref(Skill.X)` in the machine,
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
  // Normal · Strings to Steel
  BasicAttackStringbladeStage1: line('Normal', 'Basic Attack - Stringblade Stage 1 DMG', {
    data: { multiplier: '30.13%*2', scaling: 'atk', element: 'Aero', type: 'Basic', concerto: 2.18, energy: 1.1, gauges: { 0: 1948 }, skillIcon: 'skill:1005801' },
    shifts: SHIFTS,
  }),
  BasicAttackStringbladeStage2: line('Normal', 'Basic Attack - Stringblade Stage 2 DMG', {
    data: { multiplier: '37.09%*2', scaling: 'atk', element: 'Aero', type: 'Basic', concerto: 2.68, energy: 1.34, gauges: { 1: 1424 }, skillIcon: 'skill:1005801' },
    shifts: SHIFTS,
  }),
  BasicAttackStringbladeStage3: line('Normal', 'Basic Attack - Stringblade Stage 3 DMG', {
    data: { multiplier: '24.36%*4', scaling: 'atk', element: 'Aero', type: 'Basic', concerto: 3.52, energy: 1.76, gauges: { 1: 1872 }, skillIcon: 'skill:1005801' },
    shifts: SHIFTS,
  }),
  BasicAttackStringbladeStage4: line('Normal', 'Basic Attack - Stringblade Stage 4 DMG', {
    data: { multiplier: '86.73%+5.43%*4', scaling: 'atk', element: 'Aero', type: 'Basic', concerto: 3.92, energy: 1.96, gauges: { 0: 3507 }, skillIcon: 'skill:1005801' },
    shifts: SHIFTS,
  }),
  HeavyAttackStringblade: line('Normal', 'Heavy Attack - Stringblade DMG', {
    data: { multiplier: '14.62%*3+21.92%*6+263.03%', scaling: 'atk', element: 'Aero', type: 'Heavy', concerto: 10.53, energy: 5.31, skillIcon: 'skill:1005801' },
    shifts: SHIFTS,
    spends: { QinHeart: 100, SwordCadence: 100 }, // needs both full; enters Ephemeral Transcendence
    upgrades: [
      UPGRADE_MINDLOCK,
      {
        seq: 2, id: 'c.qing.s2', group: Group.Sequence, source: Sequence.S2,
        text: 'Heavy Attack - Stringblade multiplier +40%',
        mods: [{ key: Mod.MultBonus, value: 40 }],
        label: 'Heavy Attack - Stringblade',
      },
      UPGRADE_S6,
    ],
  }),
  MidAirAttackStringbladeStage1: line('Normal', 'Mid-air Attack - Stringblade Stage 1 DMG', {
    data: { multiplier: '7.24%*5+54.28%', scaling: 'atk', element: 'Aero', type: 'Basic', concerto: 3.25, energy: 1.63, gauges: { 1: 1737 }, skillIcon: 'skill:1005801' },
    shifts: SHIFTS,
  }),
  MidAirAttackStringbladeStage2: line('Normal', 'Mid-air Attack - Stringblade Stage 2 DMG', {
    data: { multiplier: '44.89%+22.45%*2', scaling: 'atk', element: 'Aero', type: 'Basic', concerto: 3.24, energy: 1.63, gauges: { 1: 1724 }, skillIcon: 'skill:1005801' },
    shifts: SHIFTS,
  }),
  MidAirAttackStringbladeStage3: line('Normal', 'Mid-air Attack - Stringblade Stage 3 DMG', {
    data: { multiplier: '11.14%*5+83.51%', scaling: 'atk', element: 'Aero', type: 'Basic', concerto: 5, energy: 2.5, gauges: { 1: 2673 }, skillIcon: 'skill:1005801' },
    shifts: SHIFTS,
  }),
  PlungingAttack: line('Normal', 'Plunging Attack DMG', {
    data: { multiplier: '86.29%', scaling: 'atk', element: 'Aero', type: 'Basic', concerto: 3.1, energy: 1.55, skillIcon: 'skill:1005801' },
    shifts: SHIFTS,
  }),
  DodgeCounterStringblade: line('Normal', 'Dodge Counter - Stringblade DMG', {
    data: { multiplier: '45.23%*4', scaling: 'atk', element: 'Aero', type: 'Basic', concerto: 6.52, energy: 3.28, gauges: { 1: 3472 }, skillIcon: 'skill:1005801' },
    shifts: SHIFTS,
  }),
  S1LikeCloudsThatMeetAndDriftApart: line('Normal', 'S1 · Like Clouds That Meet and Drift Apart DMG', {
    data: { multiplier: '400%', scaling: 'atk', element: 'Aero', type: 'Basic', skillIcon: 'skill:1005801' },
    shifts: SHIFTS,
  }),
  // Skill · Severing Note
  SeveringNoteJudgement: line('Skill', 'Severing Note: Judgement DMG', {
    data: { multiplier: '20.88%*2+97.42%', scaling: 'atk', element: 'Aero', type: 'Skill', concerto: 5, energy: 2.51, skillIcon: 'skill:1005802' },
    shifts: SHIFTS,
    gains: { QinHeart: 45 },
    changes: [{ when: When.ResonantChime, source: Intro.TonalityShift, gains: { QinHeart: 30 } }],
    upgrades: [
      {
        seq: 5, id: 'c.qing.s5', group: Group.Sequence, source: Sequence.S5,
        text: 'Severing Note: Judgement multiplier +100%',
        mods: [{ key: Mod.MultBonus, value: 100 }],
        label: 'Severing Note: Judgement',
      },
    ],
  }),
  SeveringNoteAscendant: line('Skill', 'Severing Note: Ascendant DMG', {
    data: { multiplier: '28.40%+33.13%*2', scaling: 'atk', element: 'Aero', type: 'Skill', concerto: 3.4, energy: 1.71, gauges: { 1: 1817 }, skillIcon: 'skill:1005802' },
    shifts: SHIFTS,
  }),
  // Liberation · Billows Beneath Heaven
  BillowsBeneathHeaven: line('Liberation', 'Skill DMG', {
    data: { multiplier: '33.41%*10+1336.01%', scaling: 'atk', element: 'Aero', type: 'Liberation', skillIcon: 'skill:1005803' },
    shifts: SHIFTS,
    upgrades: [
      {
        seq: 0, id: 'c.qing.mindlock.lib', group: Group.Self, source: Inherent.ToKnowToBanish,
        text: 'Billows Beneath Heaven: 2% more DMG per Mindlock stack (+5% first 7)',
        condition: stacks('Mindlock stacks', 15, { key: 'c.qing.mindlock' }),
        mods: [{ key: Mod.Amplify, value: 0, byStacks: mindlockBonus }],
        label: 'Resonance Liberation',
      },
      {
        seq: 3, id: 'c.qing.s3', group: Group.Sequence, source: Sequence.S3,
        text: 'Billows Beneath Heaven Crit. DMG +100%',
        mods: [{ key: Stat.CritDmg, value: 100 }],
        label: 'Resonance Liberation',
      },
      UPGRADE_S6,
    ],
  }),
  // Intro · Tonality Shift
  TonalityShift: line('Intro', 'Skill DMG', {
    data: { multiplier: '39.79%+46.42%*2', scaling: 'atk', element: 'Aero', type: 'Intro', energy: 10, skillIcon: 'skill:1005806' },
    shifts: SHIFTS,
    gains: { SwordCadence: 30 },
  }),
  // Outro · Lingering Song
  LingeringSong: line('Outro', 'Lingering Song DMG', {
    data: { multiplier: '800%', scaling: 'atk', element: 'Aero', type: 'Outro', skillIcon: 'skill:1005809' },
    shifts: SHIFTS,
  }),
  // Forte · Formless Heart Sword
  BasicAttackEphemeralTranscendenceStage1: line('Forte', 'Basic Attack - Ephemeral Transcendence Stage 1 DMG', {
    data: { multiplier: '44.89%+22.45%*2', scaling: 'atk', element: 'Aero', type: 'Basic', concerto: 3.24, energy: 1.63, skillIcon: 'skill:1005807' },
    shifts: SHIFTS,
    gains: { HeartSwordIntent: 25 }, // estimate (see resources.ts)
    upgrades: [
      UPGRADE_MINDLOCK,
      UPGRADE_ET,
    ],
  }),
  BasicAttackEphemeralTranscendenceStage2: line('Forte', 'Basic Attack - Ephemeral Transcendence Stage 2 DMG', {
    data: { multiplier: '23.11%*5', scaling: 'atk', element: 'Aero', type: 'Basic', concerto: 4.15, energy: 2.1, skillIcon: 'skill:1005807' },
    shifts: SHIFTS,
    gains: { HeartSwordIntent: 25 },
    upgrades: [
      UPGRADE_MINDLOCK,
      UPGRADE_ET,
    ],
  }),
  BasicAttackEphemeralTranscendenceStage3: line('Forte', 'Basic Attack - Ephemeral Transcendence Stage 3 DMG', {
    data: { multiplier: '20.88%*3+31.32%*2', scaling: 'atk', element: 'Aero', type: 'Basic', concerto: 4.51, energy: 2.28, skillIcon: 'skill:1005807' },
    shifts: SHIFTS,
    gains: { HeartSwordIntent: 25 },
    upgrades: [
      UPGRADE_MINDLOCK,
      UPGRADE_ET,
    ],
  }),
  BasicAttackEphemeralTranscendenceStage4: line('Forte', 'Basic Attack - Ephemeral Transcendence Stage 4 DMG', {
    data: { multiplier: '18.10%*4+108.56%', scaling: 'atk', element: 'Aero', type: 'Basic', concerto: 6.5, energy: 3.27, skillIcon: 'skill:1005807' },
    shifts: SHIFTS,
    gains: { HeartSwordIntent: 25 },
    upgrades: [
      UPGRADE_MINDLOCK,
      UPGRADE_ET,
    ],
  }),
  DodgeCounterEphemeralTranscendence: line('Forte', 'Dodge Counter - Ephemeral Transcendence DMG', {
    data: { multiplier: '26.45%*4+158.66%', scaling: 'atk', element: 'Aero', type: 'Basic', concerto: 9.5, energy: 4.77, skillIcon: 'skill:1005807' },
    shifts: SHIFTS,
    upgrades: [
      UPGRADE_MINDLOCK,
      UPGRADE_ET,
    ],
  }),
  HeavensReckoningEphemeralTranscendence: line('Forte', "Heaven's Reckoning: Ephemeral Transcendence DMG", {
    data: { multiplier: '27.84%*9+445.34%', scaling: 'atk', element: 'Aero', type: 'Heavy', energy: 23, skillIcon: 'skill:1005807' },
    shifts: SHIFTS,
    spends: { HeartSwordIntent: 100 },
    upgrades: [
      UPGRADE_MINDLOCK,
      {
        seq: 0, id: 'c.qing.hr', group: Group.Self, source: Forte.HeavensClarity,
        text: 'After Heavy Attack - Stringblade with Heaven’s Clarity: Heaven’s Reckoning multiplier +100%',
        condition: toggle('Heavy Attack - Stringblade cast with Heaven’s Clarity'),
        mods: [{ key: Mod.MultBonus, value: 100 }],
        label: 'Heaven’s Reckoning',
      },
      {
        seq: 3, id: 'c.qing.s3b', group: Group.Sequence, source: Sequence.S3WorldInChorus,
        text: "Heaven's Reckoning multiplier +3% per stack",
        condition: stacks('World in Chorus stacks', 25),
        mods: [{ key: Mod.MultBonus, value: 3 }],
        label: 'Heaven\'s Reckoning',
      },
      UPGRADE_S6,
    ],
  }),
};
