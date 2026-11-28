import { lineOf, toggle, upgrade } from '../define';
import { Group, Mod, NegativeStatus, Stat } from '../../enums';
import { Inherent, Sequence, When } from './enums';
import type { ResourceName } from './resources';

const line = lineOf<ResourceName>();

// Upgrades on several lines: each line they touch lists them in `upgrades`
const UPGRADE_SKY = upgrade({
  seq: 0, id: 'c.sui.sky', group: Group.Self, source: Inherent.SkyOverWater,
  text: 'Awakening Spring / Tinkling Jade: Crit. Rate +80%, Glacio DMG +240% (once every 25s)',
  condition: toggle('Sky Over Water ready'),
  mods: [{ key: Stat.CritRate, value: 80 }, { key: Stat.GlacioDmg, value: 240 }],
  label: 'Awakening Spring and Intro Skill - Tinkling Jade',
});
const UPGRADE_S5 = upgrade({
  seq: 5, id: 'c.sui.s5', group: Group.Sequence, source: Sequence.S5,
  text: 'Drizzle Stance Basic / Heavy Attack multipliers +100%',
  mods: [{ key: Mod.MultBonus, value: 100 }],
  label: 'Drizzle Stance Basic and Heavy Attacks',
});
const UPGRADE_S6 = upgrade({
  seq: 6, id: 'c.sui.s6', group: Group.Sequence, source: Sequence.S6,
  text: 'Awakening Spring / Tinkling Jade Crit. DMG +500%',
  mods: [{ key: Stat.CritDmg, value: 500 }],
  label: 'Awakening Spring and Intro Skill - Tinkling Jade',
});

/**
 * Suisui's skill lines: every damage line of their kit, by skill. Use them by name: `ref(Skill.X)` in the machine,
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
  // Normal · Unraveled Spring
  BasicAttackZephyrStanceStage1: line('Normal', 'Basic Attack - Zephyr Stance Stage 1 DMG', {
    data: { multiplier: '63.15%', scaling: 'atk', element: 'Glacio', type: 'Basic', concerto: 3.18, energy: 1, gauges: { 0: 24 }, skillIcon: 'skill:1005701' },
    gains: { CloudBreath: 30 },
    seconds: 0.65, // ToA: first input → Awakening Spring, 2.4–2.9 s for 4 Zephyr Basics
  }),
  BasicAttackZephyrStanceStage2: line('Normal', 'Basic Attack - Zephyr StanceStage 2 DMG', {
    data: { multiplier: '61.00%+61.00%', scaling: 'atk', element: 'Glacio', type: 'Basic', concerto: 6.14, energy: 1.92, gauges: { 0: 46 }, skillIcon: 'skill:1005701' },
    gains: { CloudBreath: 30 },
    seconds: 0.65, // the game's own label has no space
  }),
  BasicAttackZephyrStanceStage3: line('Normal', 'Basic Attack - Zephyr Stance Stage 3 DMG', {
    data: { multiplier: '41.80%+41.80%+55.74%', scaling: 'atk', element: 'Glacio', type: 'Basic', concerto: 7.03, energy: 2.2, gauges: { 0: 53 }, skillIcon: 'skill:1005701' },
    gains: { CloudBreath: 30 },
    seconds: 0.65,
  }),
  BasicAttackZephyrStanceStage4: line('Normal', 'Basic Attack - Zephyr Stance Stage 4 DMG', {
    data: { multiplier: '79.53%+15.91%*5', scaling: 'atk', element: 'Glacio', type: 'Basic', concerto: 8, energy: 2.5, gauges: { 0: 60 }, skillIcon: 'skill:1005701' },
    gains: { CloudBreath: 30 },
    seconds: 0.65,
  }),
  MidAirAttackZephyrStance: line('Normal', 'Mid-air Attack - Zephyr Stance DMG', {
    data: { multiplier: '70.72%', scaling: 'atk', element: 'Glacio', type: 'Basic', concerto: 5.93, energy: 1.86, skillIcon: 'skill:1005701' },
  }),
  DodgeCounterZephyrStance: line('Normal', 'Dodge Counter - Zephyr Stance DMG', {
    data: { multiplier: '51.20%+51.20%+68.27%', scaling: 'atk', element: 'Glacio', type: 'Basic', concerto: 8.6, energy: 2.7, gauges: { 0: 30 }, skillIcon: 'skill:1005701' },
  }),
  // Skill · Vernal Screen
  ResonanceSkillZephyrStance: line('Skill', 'Resonance Skill - Zephyr Stance DMG', {
    data: { multiplier: '23.86%*6', scaling: 'atk', element: 'Glacio', type: 'Skill', concerto: 7.2, energy: 2.28, skillIcon: 'skill:1005702' },
    gains: { CloudBreath: 30 },
  }),
  AwakeningSpring: line('Skill', 'Awakening Spring DMG', {
    data: { multiplier: '28.63%', scaling: 'hp', element: 'Glacio', type: 'Skill', concerto: 9.6, energy: 5, skillIcon: 'skill:1005702' },
    inflicts: { status: NegativeStatus.GlacioChafe, stacks: 1 },
    spends: { CloudBreath: 120 },
    // once every 25 s (not tracked: her rotation is longer)
    changes: [{ source: Inherent.SkyOverWater, concerto: 18, energy: 13 }],
    seconds: 1.0, // 0.99 s to the Liberation press
    upgrades: [
      UPGRADE_SKY,
      UPGRADE_S6,
    ],
  }),
  ResonanceSkillDrizzleStance: line('Skill', 'Resonance Skill - Drizzle Stance DMG', {
    data: { multiplier: '11.93%*6+71.58%', scaling: 'atk', element: 'Glacio', type: 'Skill', concerto: 7.2, energy: 2.27, skillIcon: 'skill:1005702' },
    gains: { FloralEpistle: 150 },
  }),
  // Intro · Tinkling Jade
  TinklingJade: line('Intro', 'Skill DMG', {
    data: { multiplier: '28.63%', scaling: 'hp', element: 'Glacio', type: 'Intro', concerto: 9.6, energy: 10, skillIcon: 'skill:1005706' },
    inflicts: { status: NegativeStatus.GlacioChafe, stacks: 1 },
    changes: [{ source: Inherent.SkyOverWater, concerto: 18, energy: 13 }],
    upgrades: [
      UPGRADE_SKY,
      UPGRADE_S6,
    ],
  }),
  // Forte · Lambent Gold
  BasicAttackDrizzleStanceStage1: line('Forte', 'Basic Attack - Drizzle Stance Stage 1 DMG', {
    data: { multiplier: '19.57%*2+19.57%*2', scaling: 'atk', element: 'Glacio', type: 'Basic', concerto: 3.96, energy: 1.24, gauges: { 1: 84 }, skillIcon: 'skill:1005707' },
    gains: { FloralEpistle: 150 },
    seconds: 1.25, // ToA: end of the Liberation cinematic → switch, 6.0 s for 4 Drizzle Basics + Echo
    upgrades: [
      UPGRADE_S5,
    ],
  }),
  BasicAttackDrizzleStanceStage2: line('Forte', 'Basic Attack - Drizzle Stance Stage 2 DMG', {
    data: { multiplier: '31.81%+15.91%*2+15.91%*2+31.81%+31.81%', scaling: 'atk', element: 'Glacio', type: 'Basic', concerto: 8, energy: 2.5, gauges: { 1: 170 }, skillIcon: 'skill:1005707' },
    gains: { FloralEpistle: 150 },
    seconds: 1.25,
    upgrades: [
      UPGRADE_S5,
    ],
  }),
  BasicAttackDrizzleStanceStage3: line('Forte', 'Basic Attack - Drizzle Stance Stage 3 DMG', {
    data: { multiplier: '13.76%*3+13.76%*3+13.76%*3+13.76%*3', scaling: 'atk', element: 'Glacio', type: 'Basic', concerto: 8.4, energy: 2.64, gauges: { 1: 180 }, skillIcon: 'skill:1005707' },
    gains: { FloralEpistle: 150 },
    seconds: 1.25,
    upgrades: [
      UPGRADE_S5,
    ],
  }),
  BasicAttackDrizzleStanceStage4: line('Forte', 'Basic Attack - Drizzle Stance Stage 4 DMG', {
    data: { multiplier: '159.05%', scaling: 'atk', element: 'Glacio', type: 'Basic', concerto: 8, energy: 2.5, gauges: { 1: 170 }, skillIcon: 'skill:1005707' },
    inflicts: { status: NegativeStatus.GlacioChafe, stacks: 1 },
    gains: { FloralEpistle: 150 },
    seconds: 1.25,
    upgrades: [
      UPGRADE_S5,
    ],
    changes: [{ seq: 3, when: When.Kingfisher, source: Sequence.S3, gains: { FloralEpistle: 350 }, concerto: 20 }],
  }),
  HeavyAttackDrizzleStance: line('Forte', 'Heavy Attack - Drizzle Stance', {
    data: { multiplier: '11.93%*10+119.29%', scaling: 'atk', element: 'Glacio', type: 'Heavy', concerto: 12, energy: 3.78, gauges: { 1: 258 }, skillIcon: 'skill:1005707' },
    gains: { FloralEpistle: 150 },
    upgrades: [
      UPGRADE_S5,
    ],
  }),
  IlluminatingDew: line('Forte', 'Illuminating Dew DMG', {
    data: { multiplier: '104.98%', scaling: 'atk', element: 'Glacio', type: 'Basic', concerto: 8.8, energy: 2.75, skillIcon: 'skill:1005707' },
  }),
  SwallowsCut: line('Forte', "Swallow's Cut DMG", {
    data: { multiplier: '107.65%', scaling: 'atk', element: 'Glacio', type: 'Basic', concerto: 9.03, energy: 2.82, skillIcon: 'skill:1005707' },
  }),
};
