import { lineOf, stacks, toggle, upgrade } from '../define';
import { Group, Mod, Stat } from '../../enums';
import { Sequence, Forte, ResonanceSkill } from './enums';

const line = lineOf<never>();

// Upgrades on several lines: each line they touch lists them in `upgrades`
const UPGRADE_JUDGE = upgrade({
  seq: 0, id: 'c.luuk.judge', group: Group.Self, source: Forte.AureateJudge,
  text: 'Aureate Judge: Aureole of Execution multipliers +110%; after Glare, Gavel / Ichor Deposit +110%',
  condition: toggle('Aureate Judge'),
  mods: [{ key: Mod.MultBonus, value: 110 }],
  label: 'Aureole of Execution, Gavel of Earthshaker and Ichor Deposit',
});
const UPGRADE_S1 = upgrade({
  seq: 1, id: 'c.luuk.s1', group: Group.Sequence, source: Sequence.S1,
  text: 'Mid-air Attack DMG +150%',
  mods: [{ key: Stat.AllDmg, value: 150 }],
  label: 'Mid-air Attacks',
});
const UPGRADE_S3 = upgrade({
  seq: 3, id: 'c.luuk.s3', group: Group.Sequence, source: Sequence.S3,
  text: 'Aureate Judge: Aureole / Gavel / Ichor Deposit multipliers +136% more',
  condition: toggle('Aureate Judge', { key: 'c.luuk.judge' }),
  mods: [{ key: Mod.MultBonus, value: 136 }],
  label: 'Aureole of Execution, Gavel of Earthshaker and Ichor Deposit',
});
const UPGRADE_S6 = upgrade({
  seq: 6, id: 'c.luuk.s6', group: Group.Sequence, source: Sequence.S6,
  text: 'After Tune Break DMG: Aureole / Ichor Deposit / Gavel deal 30% more DMG',
  condition: toggle('Team dealt Tune Break DMG', { key: 'c.luuk.s4' }),
  mods: [{ key: Mod.Amplify, value: 30 }],
  label: 'Aureole of Execution, Gavel of Earthshaker and Ichor Deposit',
});

/**
 * Luuk Herssen's skill lines: every damage line of their kit, by skill. Use them by name: `ref(Skill.X)` in the machine,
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
  // Normal · Such is Light
  BasicAttackStage1: line('Normal', 'Basic Attack Stage 1 DMG', {
    data: { multiplier: '40.56%+40.56%', scaling: 'atk', element: 'Spectro', type: 'Basic', concerto: 2.4, energy: 1.2, gauges: { 0: 1200 }, skillIcon: 'skill:1004701' },
  }),
  BasicAttackStage2: line('Normal', 'Basic Attack Stage 2 DMG', {
    data: { multiplier: '60.16%+90.24%', scaling: 'atk', element: 'Spectro', type: 'Basic', concerto: 4.45, energy: 2.23, gauges: { 0: 2225 }, skillIcon: 'skill:1004701' },
  }),
  BasicAttackStage3: line('Normal', 'Basic Attack Stage 3 DMG', {
    data: { multiplier: '5.02%*30', scaling: 'atk', element: 'Spectro', type: 'Basic', concerto: 4.5, energy: 2.4, gauges: { 0: 2250 }, skillIcon: 'skill:1004701' },
  }),
  BasicAttackStage4: line('Normal', 'Basic Attack Stage 4 DMG', {
    data: { multiplier: '96.33%', scaling: 'atk', element: 'Spectro', type: 'Basic', concerto: 2.85, energy: 1.43, gauges: { 0: 1425 }, skillIcon: 'skill:1004701' },
  }),
  HeavyAttack: line('Normal', 'Heavy Attack DMG', {
    data: { multiplier: '91.26%', scaling: 'atk', element: 'Spectro', type: 'Heavy', concerto: 2.7, energy: 1.35, gauges: { 0: 1350 }, skillIcon: 'skill:1004701' },
  }),
  MidAirAttackStage1: line('Normal', 'Mid-air Attack Stage 1 DMG', {
    data: { multiplier: '57.46%', scaling: 'atk', element: 'Spectro', type: 'Basic', concerto: 1.7, energy: 0.85, gauges: { 0: 850 }, skillIcon: 'skill:1004701' },
    upgrades: [
      UPGRADE_S1,
    ],
  }),
  MidAirAttackStage2ScytheDissection: line('Normal', 'Mid-air Attack Stage 2 Scythe: Dissection DMG', {
    data: { multiplier: '28.23%+28.23%+37.63%', scaling: 'atk', element: 'Spectro', type: 'Basic', concerto: 2.5, energy: 1.4, gauges: { 0: 1250 }, skillIcon: 'skill:1004701' },
    upgrades: [
      UPGRADE_S1,
    ],
  }),
  MidAirAttackStage3ScytheDissection: line('Normal', 'Mid-air Attack Stage 3 Scythe: Dissection DMG', {
    data: { multiplier: '42.93%+42.93%+57.24%', scaling: 'atk', element: 'Spectro', type: 'Basic', concerto: 3.96, energy: 2.73, gauges: { 0: 1976 }, skillIcon: 'skill:1004701' },
    upgrades: [
      UPGRADE_S1,
    ],
  }),
  MidAirAttackStage2ScytheResction: line('Normal', 'Mid-air Attack Stage 2 Scythe: Resction DMG', {
    data: { multiplier: '50.42%+50.42%', scaling: 'atk', element: 'Spectro', type: 'Basic', concerto: 2.7, energy: 1.5, gauges: { 0: 1350 }, skillIcon: 'skill:1004701' },
    upgrades: [
      UPGRADE_S1,
    ],
  }),
  MidAirAttackStage3ScytheResction: line('Normal', 'Mid-air Attack Stage 3 Scythe: Resction DMG', {
    data: { multiplier: '74.92%+74.92%', scaling: 'atk', element: 'Spectro', type: 'Basic', concerto: 4.16, energy: 2.82, gauges: { 0: 2076 }, skillIcon: 'skill:1004701' },
    upgrades: [
      UPGRADE_S1,
    ],
  }),
  MidAirAttackStage4: line('Normal', 'Mid-air Attack Stage 4 DMG', {
    data: { multiplier: '104.78%', scaling: 'atk', element: 'Spectro', type: 'Basic', concerto: 1, energy: 1.55, gauges: { 0: 1550 }, skillIcon: 'skill:1004701' },
    upgrades: [
      UPGRADE_S1,
    ],
  }),
  GroundDodgeCounter: line('Normal', 'Ground Dodge Counter DMG', {
    data: { multiplier: '125.90%+125.90%', scaling: 'atk', element: 'Spectro', type: 'Basic', concerto: 7.46, energy: 2.24, gauges: { 0: 2226 }, skillIcon: 'skill:1004701' },
  }),
  MidAirDodgeCounter: line('Normal', 'Mid-air Dodge Counter DMG', {
    data: { multiplier: '256.87%', scaling: 'atk', element: 'Spectro', type: 'Basic', concerto: 7.6, energy: 2.3, gauges: { 0: 2300 }, skillIcon: 'skill:1004701' },
  }),
  // Skill · Reunion of All the Fallen
  GoldenReflux: line('Skill', 'Golden Reflux DMG', {
    data: { multiplier: '201.20%', scaling: 'atk', element: 'Spectro', type: 'Skill', concerto: 4.6, energy: 2.3, gauges: { 0: 2300 }, skillIcon: 'skill:1004702' },
    upgrades: [
      {
        seq: 5, id: 'c.luuk.s5b', group: Group.Sequence, source: Sequence.S5,
        text: 'Golden Reflux multiplier +50%',
        mods: [{ key: Mod.MultBonus, value: 50 }],
        label: 'Golden Reflux',
      },
    ],
  }),
  AureoleOfExecutionRing: line('Skill', 'Aureole of Execution: Ring DMG', {
    data: { multiplier: '26.56%*5+88.53%', scaling: 'atk', element: 'Spectro', type: 'Basic', concerto: 10, energy: 8, gauges: { 0: 3250 }, skillIcon: 'skill:1004702' },
    upgrades: [
      UPGRADE_JUDGE,
      UPGRADE_S3,
      UPGRADE_S6,
    ],
  }),
  AureoleOfExecutionBreach: line('Skill', 'Aureole of Execution: Breach DMG', {
    data: { multiplier: '95.91%*3', scaling: 'atk', element: 'Spectro', type: 'Basic', concerto: 10.02, energy: 8.01, gauges: { 0: 3225 }, skillIcon: 'skill:1004702' },
    upgrades: [
      UPGRADE_JUDGE,
      UPGRADE_S3,
      UPGRADE_S6,
    ],
  }),
  AureoleOfExecutionGlare: line('Skill', 'Aureole of Execution: Glare DMG', {
    data: { multiplier: '354.11%', scaling: 'atk', element: 'Spectro', type: 'Basic', concerto: 10, energy: 6, gauges: { 0: 2450 }, skillIcon: 'skill:1004702' },
    upgrades: [
      UPGRADE_JUDGE,
      UPGRADE_S3,
      UPGRADE_S6,
    ],
  }),
  BasicAttackGoldenImpale: line('Skill', 'Basic Attack - Golden Impale DMG', {
    data: { multiplier: '155.47%', scaling: 'atk', element: 'Spectro', type: 'Basic', concerto: 4.6, energy: 2.3, gauges: { 0: 2300 }, skillIcon: 'skill:1004702' },
  }),
  IchorDeposit: line('Skill', 'Ichor Deposit DMG', {
    data: { multiplier: '153.45%', scaling: 'atk', element: 'Spectro', type: 'Basic', skillIcon: 'skill:1004702' },
    upgrades: [
      UPGRADE_JUDGE,
      UPGRADE_S3,
      UPGRADE_S6,
    ],
  }),
  // Liberation · Rewritten in Winter's Margins
  RewrittenInWintersMargins: line('Liberation', 'Skill DMG', {
    data: { multiplier: '745.54%+49.71%*5', scaling: 'atk', element: 'Spectro', type: 'Basic', skillIcon: 'skill:1004703' },
    upgrades: [
      {
        seq: 0, id: 'c.luuk.endnotes', group: Group.Self, source: ResonanceSkill.EndnotesOnTheEndgame,
        text: 'Each stack: Rewritten in Winter\'s Margins multiplier +25% (max 3)',
        condition: stacks('Endnotes on the Endgame stacks', 3),
        mods: [{ key: Mod.MultBonus, value: 25 }],
        label: 'Resonance Liberation',
      },
      {
        seq: 2, id: 'c.luuk.s2', group: Group.Sequence, source: Sequence.S2,
        text: 'Rewritten in Winter\'s Margins multiplier +60%',
        mods: [{ key: Mod.MultBonus, value: 60 }],
        label: 'Resonance Liberation',
      },
      {
        seq: 6, id: 'c.luuk.s6lib', group: Group.Sequence, source: Sequence.S6,
        text: 'Each Endnotes stack: Rewritten in Winter\'s Margins DMG +40%',
        condition: stacks('Endnotes on the Endgame stacks', 3, { key: 'c.luuk.endnotes' }),
        mods: [{ key: Stat.AllDmg, value: 40 }],
        label: 'Resonance Liberation',
      },
    ],
  }),
  // Intro · Before Injection of Dawn
  BeforeInjectionOfDawn: line('Intro', 'Skill DMG', {
    data: { multiplier: '72.67%*3', scaling: 'atk', element: 'Spectro', type: 'Intro', energy: 10.02, skillIcon: 'skill:1004706' },
    upgrades: [
      {
        seq: 5, id: 'c.luuk.s5', group: Group.Sequence, source: Sequence.S5,
        text: 'Intro Skill DMG +80%',
        mods: [{ key: Stat.AllDmg, value: 80 }],
        label: 'Intro Skill',
      },
    ],
  }),
  // Outro · Bow to the Last Light
  BowToTheLastLight: line('Outro', 'Bow to the Last Light DMG', {
    data: { multiplier: '500%', scaling: 'atk', element: 'Spectro', type: 'Outro', skillIcon: 'skill:1004709' },
  }),
  // Forte · Spark from the Frost
  GavelOfEarthshaker: line('Forte', 'Gavel of Earthshaker DMG', {
    data: { multiplier: '306.90%', scaling: 'atk', element: 'Spectro', type: 'Basic', energy: 6, gauges: { 0: 2525 }, skillIcon: 'skill:1004707' },
    upgrades: [
      UPGRADE_JUDGE,
      UPGRADE_S3,
      UPGRADE_S6,
    ],
  }),
};
