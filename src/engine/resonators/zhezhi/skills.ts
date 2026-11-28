import { lineOf } from '../define';

const line = lineOf<never>();

/**
 * Zhezhi's skill lines: every damage line of their kit, by skill. Use them by name: `ref(Skill.X)` in the machine,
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
  // Normal · Dimming Brush
  Stage1: line('Normal', 'Stage 1 DMG', {
    data: { multiplier: '41.76%*2', scaling: 'atk', element: 'Glacio', type: 'Basic', concerto: 4.8, energy: 1.5, gauges: { 0: 1000 }, skillIcon: 'skill:1002201' },
  }),
  Stage2: line('Normal', 'Stage 2 DMG', {
    data: { multiplier: '20.55%*5', scaling: 'atk', element: 'Glacio', type: 'Basic', concerto: 5.95, energy: 1.85, gauges: { 0: 1500 }, skillIcon: 'skill:1002201' },
  }),
  Stage3: line('Normal', 'Stage 3 DMG', {
    data: { multiplier: '133.61%', scaling: 'atk', element: 'Glacio', type: 'Basic', concerto: 7.68, energy: 2.4, gauges: { 0: 2500 }, skillIcon: 'skill:1002201' },
  }),
  HA: line('Normal', 'HA DMG', {
    data: { multiplier: '112.72%', scaling: 'atk', element: 'Glacio', type: 'Heavy', concerto: 5.34, energy: 1.67, gauges: { 0: 1500 }, skillIcon: 'skill:1002201' },
  }),
  MidAirAttack: line('Normal', 'Mid-air Attack DMG', {
    data: { multiplier: '24.95%*5+104.78%', scaling: 'atk', element: 'Glacio', type: 'Basic', concerto: 10.91, energy: 3.4, gauges: { 0: 2500 }, skillIcon: 'skill:1002201' },
  }),
  DodgeCounter: line('Normal', 'Dodge Counter DMG', {
    data: { multiplier: '29.07%*5', scaling: 'atk', element: 'Glacio', type: 'Basic', energy: 2.15, gauges: { 0: 1500 }, skillIcon: 'skill:1002201' },
  }),
  // Skill · Manifestation
  Press: line('Skill', 'Press DMG', {
    data: { multiplier: '98.42%*3', scaling: 'atk', element: 'Glacio', type: 'Skill', energy: 7.92, skillIcon: 'skill:1002202' },
  }),
  Hold: line('Skill', 'Hold DMG', {
    data: { multiplier: '98.42%*3', scaling: 'atk', element: 'Glacio', type: 'Skill', energy: 7.92, skillIcon: 'skill:1002202' },
  }),
  MidAirPress: line('Skill', 'Mid-air Press DMG', {
    data: { multiplier: '98.42%*3', scaling: 'atk', element: 'Glacio', type: 'Skill', energy: 7.92, skillIcon: 'skill:1002202' },
  }),
  // Liberation · Living Canvas
  InklitSpirit: line('Liberation', 'Inklit Spirit DMG', {
    data: { multiplier: '65.21%', scaling: 'atk', element: 'Glacio', type: 'Basic', skillIcon: 'skill:1002203' },
  }),
  // Intro · Radiant Ruin
  RadiantRuin: line('Intro', 'DMG', {
    data: { multiplier: '86.16%*3', scaling: 'atk', element: 'Glacio', type: 'Intro', energy: 10.02, skillIcon: 'skill:1002206' },
  }),
  // Forte · Ink and Wash
  HAConjuration: line('Forte', 'HA - Conjuration DMG', {
    data: { multiplier: '83.01%*3', scaling: 'atk', element: 'Glacio', type: 'Heavy', concerto: 6.69, energy: 2.1, skillIcon: 'skill:1002207' },
  }),
  StrokeOfGenius: line('Forte', 'Stroke of Genius DMG', {
    data: { multiplier: '298.22%', scaling: 'atk', element: 'Glacio', type: 'Basic', energy: 7, skillIcon: 'skill:1002207' },
  }),
  CreationsZenith: line('Forte', "Creation's Zenith DMG", {
    data: { multiplier: '119.29%*3', scaling: 'atk', element: 'Glacio', type: 'Basic', energy: 7.02, skillIcon: 'skill:1002207' },
  }),
};
