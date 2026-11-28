import { lineOf, stacks } from '../define';
import { Group, Mod, NegativeStatus } from '../../enums';
import { Sequence } from './enums';
import type { ResourceName } from './resources';

const line = lineOf<ResourceName>();

/**
 * Lucilla's skill lines: every damage line of their kit, by skill. Use them by name: `ref(Skill.X)` in the machine,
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
  // Normal · Snapshot
  BasicAttackStage1: line('Normal', 'Basic Attack Stage 1 DMG', {
    data: { multiplier: '59.29%', scaling: 'atk', element: 'Glacio', type: 'Basic', concerto: 1.71, energy: 1.07, skillIcon: 'skill:1005001' },
  }),
  BasicAttackStage2: line('Normal', 'Basic Attack Stage 2 DMG', {
    data: { multiplier: '26.89%+40.34%', scaling: 'atk', element: 'Glacio', type: 'Basic', concerto: 1.94, energy: 1.22, skillIcon: 'skill:1005001' },
  }),
  BasicAttackStage3Unremarkable: line('Normal', 'Basic Attack Stage 3 - Unremarkable DMG', {
    data: { multiplier: '159.55%', scaling: 'atk', element: 'Glacio', type: 'Basic', concerto: 5.74, energy: 3.59, skillIcon: 'skill:1005001' },
    gains: { Trace: 25 },
  }),
  BasicAttackStage3Commendable: line('Normal', 'Basic Attack Stage 3 - Commendable DMG', {
    data: { multiplier: '235.27%', scaling: 'atk', element: 'Glacio', type: 'Basic', concerto: 6.77, energy: 4.23, skillIcon: 'skill:1005001' },
    gains: { Trace: 50 },
  }),
  MidAirAttack: line('Normal', 'Mid-air Attack DMG', {
    data: { multiplier: '86.29%', scaling: 'atk', element: 'Glacio', type: 'Basic', concerto: 3.66, energy: 1.55, skillIcon: 'skill:1005001' },
  }),
  DodgeCounter: line('Normal', 'Dodge Counter DMG', {
    data: { multiplier: '67.83%+82.90%', scaling: 'atk', element: 'Glacio', type: 'Basic', concerto: 6.4, energy: 2.71, skillIcon: 'skill:1005001' },
  }),
  // Skill · Phantom Frame
  PhantomFrame: line('Skill', 'Phantom Frame DMG', {
    data: { multiplier: '13.26%*3', scaling: 'atk', element: 'Glacio', type: 'Skill', concerto: 2.07, energy: 1.26, skillIcon: 'skill:1005002' },
  }),
  Compensate: line('Skill', 'Compensate DMG', {
    data: { multiplier: '249.07%', scaling: 'atk', element: 'Glacio', type: 'Skill', concerto: 3.08, energy: 9.31, skillIcon: 'skill:1005002' },
    gains: { Trace: 25 },
  }),
  Spotlight: line('Skill', 'Spotlight DMG', {
    data: { multiplier: '82.35%+82.35%+274.48%+109.80%', scaling: 'atk', element: 'Glacio', type: 'Skill', concerto: 6.8, energy: 27.9, skillIcon: 'skill:1005002' },
    gains: { Trace: 50 },
    concerto: 20, // "Spotlight restores 20 Concerto"
  }),
  // Liberation · Clear As Day
  ClearAsDay: line('Liberation', 'Clear As Day DMG', {
    data: { multiplier: '142.74%', scaling: 'atk', element: 'Glacio', type: 'Basic', skillIcon: 'skill:1005003' },
    spends: { Trace: 150 }, // needs 3 Photos; Letting It Go uses them up
  }),
  BasicAttackTracingFormsStage1: line('Liberation', 'Basic Attack - Tracing Forms Stage 1 DMG', {
    data: { multiplier: '30.64%+45.95%', scaling: 'atk', element: 'Glacio', type: 'Basic', concerto: 2.07, energy: 1.08, skillIcon: 'skill:1005003' },
    seconds: 3.2, // the whole held string (Tracing Forms 1-2-3 + Oblivion + Letting It Go): 3.19 / 3.22 s, ToA, end of Clear As Day → switch
  }),
  BasicAttackTracingFormsStage2: line('Liberation', 'Basic Attack - Tracing Forms Stage 2 DMG', {
    data: { multiplier: '59.77%+89.65%', scaling: 'atk', element: 'Glacio', type: 'Basic', concerto: 4.02, energy: 2.1, skillIcon: 'skill:1005003' },
  }),
  BasicAttackTracingFormsStage3: line('Liberation', 'Basic Attack - Tracing Forms Stage 3 DMG', {
    data: { multiplier: '52.12%*8', scaling: 'atk', element: 'Glacio', type: 'Basic', concerto: 11.2, energy: 5.84, skillIcon: 'skill:1005003' },
  }),
  LettingItGo: line('Liberation', 'Letting It Go DMG', {
    data: { multiplier: '84.81%*3+593.64%', scaling: 'atk', element: 'Glacio', type: 'Basic', concerto: 7.88, energy: 3.36, skillIcon: 'skill:1005003' },
    concerto: 20,
    upgrades: [
      {
        seq: 3, id: 'c.luc.s3', group: Group.Sequence, source: Sequence.S3,
        text: 'Letting It Go multiplier +100%',
        mods: [{ key: Mod.MultBonus, value: 100 }],
        label: 'Letting It Go',
      },
      {
        seq: 6, id: 'c.luc.s6', group: Group.Sequence, source: Sequence.S6,
        text: 'Each Remembrance stack: Letting It Go deals 200% more DMG (max 3)',
        condition: stacks('Remembrance stacks', 3),
        mods: [{ key: Mod.Amplify, value: 200 }],
        label: 'Letting It Go',
      },
    ],
  }),
  MidAirAttackReminiscence: line('Liberation', 'Mid-air Attack - Reminiscence DMG', {
    data: { multiplier: '110.94%', scaling: 'atk', element: 'Glacio', type: 'Basic', concerto: 3.66, energy: 1.55, skillIcon: 'skill:1005003' },
  }),
  DodgeCounterReminiscence: line('Liberation', 'Dodge Counter - Reminiscence DMG', {
    data: { multiplier: '115.55%+141.22%', scaling: 'atk', element: 'Glacio', type: 'Basic', concerto: 8.47, energy: 3.6, skillIcon: 'skill:1005003' },
  }),
  // Intro · Clip It
  ClipIt: line('Intro', 'Clip It DMG', {
    data: { multiplier: '97.42%', scaling: 'atk', element: 'Glacio', type: 'Intro', concerto: 4.13, energy: 11.75, skillIcon: 'skill:1005006' },
    inflicts: { status: NegativeStatus.GlacioChafe, stacks: 1 },
    gains: { Trace: 100 },
  }),
  ClipItHardCut: line('Intro', 'Clip It: Hard Cut DMG', {
    data: { multiplier: '149.41%', scaling: 'atk', element: 'Glacio', type: 'Intro', concerto: 4.93, energy: 12.09, skillIcon: 'skill:1005006' },
    inflicts: { status: NegativeStatus.GlacioChafe, stacks: 1 },
  }),
  // Forte · Memory Palace
  Oblivion: line('Forte', 'Oblivion DMG', {
    data: { multiplier: '285.48%', scaling: 'atk', element: 'Glacio', type: 'Basic', skillIcon: 'skill:1005007' },
    upgrades: [
      {
        seq: 5, id: 'c.luc.s5', group: Group.Sequence, source: Sequence.S5,
        text: 'Oblivion multiplier +50%',
        mods: [{ key: Mod.MultBonus, value: 50 }],
        label: 'Oblivion',
      },
    ],
  }),
};
