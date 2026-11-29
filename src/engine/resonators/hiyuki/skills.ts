import { lineOf, upgrade } from '../define';
import { Group, Mod, NegativeStatus, Stat } from '../../enums';
import { Forte, ResonanceSkill, Sequence, When } from './enums';
import type { ResourceName } from './resources';

const line = lineOf<ResourceName>();

// Upgrades on several lines: each line they touch lists them in `upgrades`
const UPGRADE_S1 = upgrade({
  seq: 1, id: 'c.hiyuki.s1', group: Group.Sequence, source: Sequence.S1,
  text: 'Foreclaimed Self Basic / Heavy / Mid-air / Dodge multipliers +120%',
  mods: [{ key: Mod.MultBonus, value: 120 }],
  label: 'Foreclaimed Self Basic / Heavy / Mid-air / Dodge Counter',
});
const UPGRADE_S3 = upgrade({
  seq: 3, id: 'c.hiyuki.s3', group: Group.Sequence, source: Sequence.S3,
  text: 'Frost Splinter / Bitterfrost multipliers +160%',
  mods: [{ key: Mod.MultBonus, value: 160 }],
  label: 'Frost Splinter and Bitterfrost',
});
const UPGRADE_S5 = upgrade({
  seq: 5, id: 'c.hiyuki.s5', group: Group.Sequence, source: Sequence.S5,
  text: 'Resonance Skill multipliers +80%',
  mods: [{ key: Mod.MultBonus, value: 80 }],
  label: 'Resonance Skill',
});
const UPGRADE_S6 = upgrade({
  seq: 6, id: 'c.hiyuki.s6', group: Group.Sequence, source: Sequence.S6,
  text: 'Inward Vision / Blade Liberation Crit. DMG +500%',
  mods: [{ key: Stat.CritDmg, value: 500 }],
  label: 'Inward Vision and Blade Liberation',
});

/**
 * Hiyuki's skill lines: every damage line of their kit, by skill. Use them by name: `ref(Skill.X)` in the machine,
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
  // Normal · Flaming Sakura Blade Art
  BasicAttackPresentSelfStage1: line('Normal', 'Basic Attack - Present Self Stage 1 DMG', {
    data: { multiplier: '37.72%+37.72%', scaling: 'atk', element: 'Glacio', type: 'Basic', concerto: 2.44, energy: 1.28, skillIcon: 'skill:1005201' },
    seconds: 0.7, // training room, first frame to idle
  }),
  BasicAttackPresentSelfStage2: line('Normal', 'Basic Attack - Present Self Stage 2 DMG', {
    data: { multiplier: '90.25%', scaling: 'atk', element: 'Glacio', type: 'Basic', concerto: 2.92, energy: 1.53, skillIcon: 'skill:1005201' },
    seconds: 0.55,
  }),
  BasicAttackPresentSelfStage3: line('Normal', 'Basic Attack - Present Self Stage 3 DMG', {
    data: { multiplier: '4.92%*5+98.37%', scaling: 'atk', element: 'Glacio', type: 'Basic', concerto: 3.99, energy: 2.12, skillIcon: 'skill:1005201' },
    inflicts: { status: NegativeStatus.GlacioChafe, stacks: 1 },
    gains: { Dedication: 100 },
    changes: [{ when: When.AfterResonanceSkill, source: ResonanceSkill.Frostblight, gains: { Dedication: 100 } }],
    seconds: 2.2, // ToA: Intro landing → Inward Vision 4.2–4.5 s; Frost Splinter alone ~2.1 s
  }),
  HeavyAttackFrostSplinterPresentSelf: line('Normal', 'Heavy Attack - Frost Splinter: Present Self DMG', {
    data: { multiplier: '79.31%*2+158.61%', scaling: 'atk', element: 'Glacio', type: 'Liberation', concerto: 9.99, energy: 5.23, skillIcon: 'skill:1005201' },
    inflicts: { status: NegativeStatus.GlacioChafe, stacks: 1 },
    spends: { Dedication: 300 },
    seconds: 2.1,
    icon: 'A2',
    upgrades: [
      UPGRADE_S3,
    ],
  }),
  MidAirAttackPresentSelf: line('Normal', 'Mid-air Attack - Present Self DMG', {
    data: { multiplier: '128.18%', scaling: 'atk', element: 'Glacio', type: 'Basic', concerto: 4.15, energy: 2.17, skillIcon: 'skill:1005201' },
  }),
  DodgeCounterPresentSelf: line('Normal', 'Dodge Counter - Present Self DMG', {
    data: { multiplier: '173.75%', scaling: 'atk', element: 'Glacio', type: 'Basic', concerto: 5.62, energy: 2.94, skillIcon: 'skill:1005201' },
  }),
  BasicAttackForeclaimedSelfStage1: line('Normal', 'Basic Attack - Foreclaimed Self Stage 1 DMG', {
    data: { multiplier: '49.27%', scaling: 'atk', element: 'Glacio', type: 'Liberation', concerto: 1.6, energy: 0.84, gauges: { 1: 10 }, skillIcon: 'skill:1005201' },
    seconds: 0.85, // ToA: Inward Vision → first Skill, 4.2–4.3 s for the 5-stage string
    upgrades: [
      UPGRADE_S1,
    ],
    changes: [{ seq: 1, when: When.S1AfterInwardVision, source: Sequence.S1, inflicts: { stacks: 1 } }], // Glacio Chafe
  }),
  BasicAttackForeclaimedSelfStage2: line('Normal', 'Basic Attack - Foreclaimed Self Stage 2 DMG', {
    data: { multiplier: '40.02%+40.02%', scaling: 'atk', element: 'Glacio', type: 'Liberation', concerto: 2.6, energy: 1.36, gauges: { 1: 16 }, skillIcon: 'skill:1005201' },
    seconds: 0.85,
    upgrades: [
      UPGRADE_S1,
    ],
    changes: [{ seq: 1, when: When.S1AfterInwardVision, source: Sequence.S1, inflicts: { stacks: 1 } }], // Glacio Chafe
  }),
  BasicAttackForeclaimedSelfStage3: line('Normal', 'Basic Attack - Foreclaimed Self Stage 3 DMG', {
    data: { multiplier: '25.16%*4+67.08%', scaling: 'atk', element: 'Glacio', type: 'Liberation', concerto: 5.45, energy: 2.86, gauges: { 1: 32 }, skillIcon: 'skill:1005201' },
    inflicts: { status: NegativeStatus.GlacioChafe, stacks: 1 },
    seconds: 0.85,
    upgrades: [
      UPGRADE_S1,
    ],
  }),
  BasicAttackForeclaimedSelfStage4: line('Normal', 'Basic Attack - Foreclaimed Self Stage 4 DMG', {
    data: { multiplier: '29.93%+29.93%+29.93%+29.93%+29.93%', scaling: 'atk', element: 'Glacio', type: 'Liberation', concerto: 4.85, energy: 2.55, gauges: { 1: 30 }, skillIcon: 'skill:1005201' },
    inflicts: { status: NegativeStatus.GlacioChafe, stacks: 1 },
    seconds: 0.85,
    upgrades: [
      UPGRADE_S1,
    ],
  }),
  BasicAttackForeclaimedSelfStage5: line('Normal', 'Basic Attack - Foreclaimed Self Stage 5 DMG', {
    data: { multiplier: '12.17%+109.47%', scaling: 'atk', element: 'Glacio', type: 'Liberation', concerto: 3.94, energy: 2.06, gauges: { 1: 24 }, skillIcon: 'skill:1005201' },
    inflicts: { status: NegativeStatus.GlacioChafe, stacks: 1 },
    seconds: 0.85,
    upgrades: [
      UPGRADE_S1,
    ],
  }),
  HeavyAttackForeclaimedSelf: line('Normal', 'Heavy Attack - Foreclaimed Self DMG', {
    data: { multiplier: '107.16%', scaling: 'atk', element: 'Glacio', type: 'Liberation', concerto: 3.47, energy: 1.81, gauges: { 1: 21 }, skillIcon: 'skill:1005201' },
    upgrades: [
      UPGRADE_S1,
    ],
  }),
  HeavyAttackBitterfrostForeclaimedSelf: line('Normal', 'Heavy Attack - Bitterfrost: Foreclaimed Self DMG', {
    data: { multiplier: '15.41%*8+493.05%', scaling: 'atk', element: 'Glacio', type: 'Liberation', energy: 8, skillIcon: 'skill:1005201' },
    inflicts: { status: NegativeStatus.GlacioChafe, stacks: 1 },
    spends: { WhiteoutBitterfrost: 3 },
    gains: { SnowforgedBlade: 1 },
    seconds: 3.1, // real animation; the ToA clock stands still (stopsClock)
    icon: 'A3',
    upgrades: [
      UPGRADE_S3,
    ],
  }),
  MidAirAttackForeclaimedSelfStage1: line('Normal', 'Mid-air Attack - Foreclaimed Self Stage 1 DMG', {
    data: { multiplier: '28.83%+28.83%+38.43%', scaling: 'atk', element: 'Glacio', type: 'Liberation', concerto: 3.13, energy: 1.63, gauges: { 1: 19 }, skillIcon: 'skill:1005201' },
    upgrades: [
      UPGRADE_S1,
    ],
  }),
  MidAirAttackForeclaimedSelfStage2: line('Normal', 'Mid-air Attack - Foreclaimed Self Stage 2 DMG', {
    data: { multiplier: '26.09%+26.09%+26.09%+26.09%', scaling: 'atk', element: 'Glacio', type: 'Liberation', concerto: 3.4, energy: 1.8, gauges: { 1: 20 }, skillIcon: 'skill:1005201' },
    inflicts: { status: NegativeStatus.GlacioChafe, stacks: 1 },
    upgrades: [
      UPGRADE_S1,
    ],
  }),
  MidAirPlungingAttackForeclaimedSelf: line('Normal', 'Mid-air Plunging Attack - Foreclaimed Self DMG', {
    data: { multiplier: '111.60%', scaling: 'atk', element: 'Glacio', type: 'Liberation', concerto: 3.61, energy: 1.89, gauges: { 1: 22 }, skillIcon: 'skill:1005201' },
    inflicts: { status: NegativeStatus.GlacioChafe, stacks: 1 },
  }),
  DodgeCounterForeclaimedSelf: line('Normal', 'Dodge Counter - Foreclaimed Self DMG', {
    data: { multiplier: '81.77%+81.77%', scaling: 'atk', element: 'Glacio', type: 'Liberation', concerto: 5.3, energy: 2.78, gauges: { 1: 32 }, skillIcon: 'skill:1005201' },
    upgrades: [
      UPGRADE_S1,
    ],
  }),
  // Skill · Frostblight
  ResonanceSkillPresentSelf: line('Skill', 'Resonance Skill - Present Self DMG', {
    data: { multiplier: '24.50%*4+97.98%', scaling: 'atk', element: 'Glacio', type: 'Skill', concerto: 6.37, energy: 3.34, skillIcon: 'skill:1005202' },
    seconds: 1.7,
    icon: 'B1',
    upgrades: [
      UPGRADE_S5,
    ],
  }),
  FrostblightJadeCleave: line('Skill', 'Frostblight: Jade Cleave DMG', {
    data: { multiplier: '66.01%*4', scaling: 'atk', element: 'Glacio', type: 'Skill', concerto: 3, energy: 10, skillIcon: 'skill:1005202' },
    // Frostheart "while casting" isn't in the damage data: (300 − 97) / 2 from the in-game check (0 after Inward Vision → Basic ×5 + Jade Cleave + Petalfall → 300)
    gains: { Frostheart: 75 },
    seconds: 1.1,
    icon: 'B2',
    upgrades: [
      UPGRADE_S5,
    ],
    changes: [{ seq: 2, when: When.S2NextSkills, source: Sequence.S2, gains: { Frostheart: 50 } }],
  }),
  FrostblightPetalfall: line('Skill', 'Frostblight: Petalfall DMG', {
    data: { multiplier: '64.02%*4+64.02%', scaling: 'atk', element: 'Glacio', type: 'Skill', concerto: 3.65, energy: 10.3, skillIcon: 'skill:1005202' },
    gains: { Frostheart: 75 }, // as Jade Cleave
    seconds: 0.9,
    icon: 'B3',
    upgrades: [
      UPGRADE_S5,
    ],
    changes: [{ seq: 2, when: When.S2NextSkills, source: Sequence.S2, gains: { Frostheart: 50 } }],
  }),
  // Liberation · Foreclaiming
  ForeclaimingInwardVision: line('Liberation', 'Foreclaiming: Inward Vision DMG', {
    data: { multiplier: '397.62%', scaling: 'atk', element: 'Glacio', type: 'Liberation', skillIcon: 'skill:1005203' },
    inflicts: { status: NegativeStatus.GlacioChafe, stacks: 4 },
    gains: { Frostheart: 50, FrosthardenIai: 3 }, // enters Foreclaimed Self with 50 frostheart and 3 frostharden Iai
    seconds: 4.1, // real animation; ToA stops the clock (FROZEN_LIBERATION_TIME)
    icon: 'C1',
    upgrades: [
      UPGRADE_S6,
    ],
  }),
  ForeclaimingBladeLiberationBase: line('Liberation', 'Foreclaiming: Blade Liberation Base DMG', {
    data: { multiplier: '198.81%+795.24%', scaling: 'atk', element: 'Glacio', type: 'Liberation', skillIcon: 'skill:1005203' },
    seconds: 6.0,
    icon: 'C2',
    upgrades: [
      UPGRADE_S6,
    ],
  }),
  // Intro · Frostedge
  Frostedge: line('Intro', 'Skill DMG', {
    data: { multiplier: '156.15%', scaling: 'atk', element: 'Glacio', type: 'Liberation', energy: 10, skillIcon: 'skill:1005206' },
    inflicts: { status: NegativeStatus.GlacioChafe, stacks: 1 },
    gains: { Dedication: 200 }, // in Present Self
  }),
  // Forte · Everfrost Dominion
  BasicAttackIai: line('Forte', 'Basic Attack - Iai DMG', {
    data: { multiplier: '283.82%+47.31%*4', scaling: 'atk', element: 'Glacio', type: 'Liberation', concerto: 3.59, energy: 1.88, skillIcon: 'skill:1005207' },
    spends: { Frostheart: 100, FrosthardenIai: 1 },
    gains: { WhiteoutBitterfrost: 1 },
    seconds: 1.0, // 2nd and 3rd Iai of three; the 1st ran 2.6 s with the Iai Stance entry
    icon: 'A1',
    upgrades: [
      {
        seq: 2, id: 'c.hiyuki.s2', group: Group.Sequence, source: Sequence.S2,
        text: 'Basic Attack - Iai multiplier +125%',
        mods: [{ key: Mod.MultBonus, value: 125 }],
        label: 'Basic Attack - Iai',
      },
    ],
    changes: [{ when: When.WithFrosthardenIai, source: Forte.EverfrostDominion, inflicts: { stacks: 3 } }], // Glacio Chafe; turns the Frostharden Iai into a Whiteout Bitterfrost
  }),
};
