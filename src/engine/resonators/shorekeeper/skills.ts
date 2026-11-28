import { lineOf, toggle, upgrade } from '../define';
import { Group, Mod, Stat } from '../../enums';
import { Sequence, Liberation, Intro } from './enums';

const line = lineOf<never>();

// Upgrades on several lines: each line they touch lists them in `upgrades`
const UPGRADE_INNER = upgrade({
  seq: 0, id: 'c.sk.inner', group: Group.Self, source: Liberation.InnerStellarealm,
  text: 'Crit. Rate: 0.05% per 1% of Energy Regen (max 12.5%)',
  condition: toggle('Inner Stellarealm (or Supernal)'),
  mods: [{ key: Stat.CritRate, value: 0, fromStat: { stat: Stat.EnergyRegen, over: 0, per: 0.05, max: 12.5 } }],
  label: 'all hits',
});
const UPGRADE_SUPERNAL = upgrade({
  seq: 0, id: 'c.sk.supernal', group: Group.Self, source: Liberation.SupernalStellarealm,
  text: 'Crit. DMG: 0.1% per 1% of Energy Regen (max 25%)',
  condition: toggle('Supernal Stellarealm'),
  mods: [{ key: Stat.CritDmg, value: 0, fromStat: { stat: Stat.EnergyRegen, over: 0, per: 0.1, max: 25 } }],
  label: 'all hits',
});

/**
 * Shorekeeper's skill lines: every damage line of their kit, by skill. Use them by name: `ref(Skill.X)` in the machine,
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
  // Normal · Origin Calculus
  Stage1: line('Normal', 'Stage 1 DMG', {
    data: { multiplier: '31.78%', scaling: 'atk', element: 'Spectro', type: 'Basic', concerto: 1.6, energy: 0.5, skillIcon: 'skill:1002501' },
    upgrades: [
      UPGRADE_INNER,
      UPGRADE_SUPERNAL,
    ],
  }),
  Stage2: line('Normal', 'Stage 2 DMG', {
    data: { multiplier: '23.86%*2', scaling: 'atk', element: 'Spectro', type: 'Basic', concerto: 2.4, energy: 0.76, skillIcon: 'skill:1002501' },
    upgrades: [
      UPGRADE_INNER,
      UPGRADE_SUPERNAL,
    ],
  }),
  Stage3: line('Normal', 'Stage 3 DMG', {
    data: { multiplier: '23.32%*3', scaling: 'atk', element: 'Spectro', type: 'Basic', concerto: 3.54, energy: 1.11, skillIcon: 'skill:1002501' },
    upgrades: [
      UPGRADE_INNER,
      UPGRADE_SUPERNAL,
    ],
  }),
  Stage4: line('Normal', 'Stage 4 DMG', {
    data: { multiplier: '72.72%', scaling: 'atk', element: 'Spectro', type: 'Basic', concerto: 3.66, energy: 1.15, skillIcon: 'skill:1002501' },
    upgrades: [
      UPGRADE_INNER,
      UPGRADE_SUPERNAL,
    ],
  }),
  HeavyAttack: line('Normal', 'Heavy Attack DMG', {
    data: { multiplier: '45.81%', scaling: 'atk', element: 'Spectro', type: 'Heavy', concerto: 3.08, energy: 0.96, skillIcon: 'skill:1002501' },
    upgrades: [
      UPGRADE_INNER,
      UPGRADE_SUPERNAL,
    ],
  }),
  PlungingAttack: line('Normal', 'Plunging Attack DMG', {
    data: { multiplier: '73.96%', scaling: 'atk', element: 'Spectro', type: 'Basic', concerto: 5, energy: 1.55, skillIcon: 'skill:1002501' },
    upgrades: [
      UPGRADE_INNER,
      UPGRADE_SUPERNAL,
    ],
  }),
  DodgeCounter: line('Normal', 'Dodge Counter DMG', {
    data: { multiplier: '87.48%*2', scaling: 'atk', element: 'Spectro', type: 'Basic', concerto: 8.8, energy: 2.76, skillIcon: 'skill:1002501' },
    upgrades: [
      UPGRADE_INNER,
      UPGRADE_SUPERNAL,
    ],
  }),
  // Skill · Chaos Theory
  DimStarButterfly: line('Skill', 'Dim Star Butterfly DMG', {
    data: { multiplier: '31.31%', scaling: 'atk', element: 'Spectro', type: 'Skill', concerto: 2, energy: 2, skillIcon: 'skill:1002502' },
    upgrades: [
      UPGRADE_INNER,
      UPGRADE_SUPERNAL,
    ],
  }),
  // Intro · Proof of Existence
  Enlightenment: line('Intro', 'Enlightenment DMG', {
    data: { multiplier: '45.30%*5', scaling: 'atk', element: 'Spectro', type: 'Skill', concerto: 10, energy: 10, skillIcon: 'skill:1002506' },
    upgrades: [
      UPGRADE_INNER,
      UPGRADE_SUPERNAL,
    ],
  }),
  Discernment: line('Intro', 'Discernment DMG', {
    data: { multiplier: '19.64%*3', scaling: 'hp', element: 'Spectro', type: 'Liberation', energy: 10.02, skillIcon: 'skill:1002506' },
    upgrades: [
      UPGRADE_INNER,
      UPGRADE_SUPERNAL,
      {
        seq: 0, id: 'c.sk.discern', group: Group.Self, source: Intro.Discernment,
        text: 'Discernment is always a Critical Hit',
        mods: [{ key: Stat.CritRate, value: 100 }],
        label: 'Intro Skill - Discernment',
      },
      {
        seq: 6, id: 'c.sk.s6', group: Group.Sequence, source: Sequence.S6,
        text: 'Discernment multiplier +42%, Crit. DMG +500%',
        mods: [{ key: Mod.MultBonus, value: 42 }, { key: Stat.CritDmg, value: 500 }],
        label: 'Intro Skill - Discernment',
      },
    ],
  }),
  // Forte · Astral Chord
  FlareStarButterfly: line('Forte', 'Flare Star Butterfly DMG', {
    data: { multiplier: '37.29%', scaling: 'atk', element: 'Spectro', type: 'Basic', concerto: 1, energy: 0.59, skillIcon: 'skill:1002507' },
    upgrades: [
      UPGRADE_INNER,
      UPGRADE_SUPERNAL,
    ],
  }),
  Illation: line('Forte', 'Illation DMG', {
    data: { multiplier: '18.97%*5', scaling: 'atk', element: 'Spectro', type: 'Heavy', energy: 2, skillIcon: 'skill:1002507' },
    upgrades: [
      UPGRADE_INNER,
      UPGRADE_SUPERNAL,
    ],
  }),
  Transmutation: line('Forte', 'Transmutation DMG', {
    data: { multiplier: '73.96%', scaling: 'atk', element: 'Spectro', type: 'Basic', energy: 1.55, skillIcon: 'skill:1002507' },
    upgrades: [
      UPGRADE_INNER,
      UPGRADE_SUPERNAL,
    ],
  }),
};
