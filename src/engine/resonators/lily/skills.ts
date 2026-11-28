import { lineOf, upgrade } from '../define';
import { Group, Stat } from '../../enums';
import { Forte, Inherent, Sequence } from './enums';
import type { ResourceName } from './resources';

const line = lineOf<ResourceName>();

// Upgrades on several lines: each line they touch lists them in `upgrades`
const UPGRADE_ER = upgrade({
  seq: 0, id: 'c.lily.er', group: Group.Self, source: Forte.EternalBloomFairytalesFinale,
  text: 'Crit. Rate and Crit. DMG from Energy Regen over 100%',
  mods: [{ key: Stat.CritRate, value: 0, fromStat: { stat: Stat.EnergyRegen, over: 100, per: 0.5, max: 80 } }, { key: Stat.CritDmg, value: 0, fromStat: { stat: Stat.EnergyRegen, over: 100, per: 1, max: 160 } }],
  label: "Eternal Bloom, Fairytale's Finale and Phantasm's End",
});
const UPGRADE_S6 = upgrade({
  seq: 6, id: 'c.lily.s6', group: Group.Sequence, source: Sequence.S6,
  text: "Fairytale's Finale / Phantasm's End Spectro DMG +100%",
  mods: [{ key: Stat.SpectroDmg, value: 100 }],
  label: "Fairytale's Finale and Phantasm's End",
});

/**
 * Lily's skill lines: every damage line of their kit, by skill. Use them by name: `ref(Skill.X)` in the machine,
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
  // Normal · Mend and Cleanse
  BasicAttackStage1: line('Normal', 'Basic Attack Stage 1 DMG', {
    data: { multiplier: '63.62%', scaling: 'atk', element: 'Spectro', type: 'Basic', concerto: 2.6, energy: 1, gauges: { 0: 49 }, skillIcon: 'skill:1006301' },
  }),
  BasicAttackStage2: line('Normal', 'Basic Attack Stage 2 DMG', {
    data: { multiplier: '29.15%+29.15%*3', scaling: 'atk', element: 'Spectro', type: 'Basic', concerto: 4.8, energy: 1.84, gauges: { 0: 88 }, skillIcon: 'skill:1006301' },
  }),
  BasicAttackStage3: line('Normal', 'Basic Attack Stage 3 DMG', {
    data: { multiplier: '95.43%', scaling: 'atk', element: 'Spectro', type: 'Basic', concerto: 3.9, energy: 1.5, skillIcon: 'skill:1006301' },
  }),
  BasicAttackStage4: line('Normal', 'Basic Attack Stage 4 DMG', {
    data: { multiplier: '38.45%*3+38.45%', scaling: 'atk', element: 'Spectro', type: 'Basic', concerto: 6.32, energy: 2.44, gauges: { 0: 112 }, skillIcon: 'skill:1006301' },
  }),
  PlungingAttack: line('Normal', 'Plunging Attack DMG', {
    data: { multiplier: '114.52%', scaling: 'atk', element: 'Spectro', type: 'Basic', concerto: 4.68, energy: 1.8, gauges: { 0: 81 }, skillIcon: 'skill:1006301' },
  }),
  DodgeCounter: line('Normal', 'Dodge Counter DMG', {
    data: { multiplier: '238.58%', scaling: 'atk', element: 'Spectro', type: 'Basic', concerto: 7.8, energy: 3, skillIcon: 'skill:1006301' },
  }),
  // Skill · Dream Blend
  ResonanceSkillReverieBlend: line('Skill', 'Resonance Skill - Reverie Blend DMG', {
    data: { multiplier: '159.05%', scaling: 'atk', element: 'Spectro', type: 'Skill', skillIcon: 'skill:1006302' },
    gains: { DreamPerfume: 130 },
    concerto: 8,
  }),
  ResonanceSkillNightmareBlend: line('Skill', 'Resonance Skill - Nightmare Blend DMG', {
    data: { multiplier: '159.05%', scaling: 'atk', element: 'Spectro', type: 'Skill', skillIcon: 'skill:1006302' },
    gains: { DreamPerfume: 130 },
    concerto: 8, // its "Reverie Blend/Nightmare Blend Concerto Regen" row
  }),
  // Liberation · Into the Dream Cradle
  DreambindContinuous: line('Liberation', 'Dreambind Continuous DMG', {
    data: { multiplier: '19.89%', scaling: 'atk', element: 'Spectro', type: 'Liberation', concerto: 0.7, skillIcon: 'skill:1006303' },
  }),
  // Intro · Blooming Dream
  IntroSkillFirstBloom: line('Intro', 'Intro Skill - First Bloom DMG', {
    data: { multiplier: '54.36%+54.36%*3', scaling: 'atk', element: 'Spectro', type: 'Intro', energy: 3.44, skillIcon: 'skill:1006306' },
  }),
  IntroSkillEternalBloom: line('Intro', 'Intro Skill - Eternal Bloom DMG', {
    data: { multiplier: '36.10%', scaling: 'hp', element: 'Spectro', type: 'Intro', energy: 3.42, skillIcon: 'skill:1006306' },
    gains: { DreamPerfume: 130 },
    changes: [{ source: Inherent.WovenScent, concerto: 10 }, { seq: 3, source: Sequence.S3, gains: { DreamPerfume: 170 } }],
    upgrades: [
      UPGRADE_ER,
      {
        seq: 6, id: 'c.lily.s6b', group: Group.Sequence, source: Sequence.S6,
        text: 'Eternal Bloom Spectro DMG +700%',
        mods: [{ key: Stat.SpectroDmg, value: 700 }],
        label: 'Intro Skill - Eternal Bloom',
      },
    ],
  }),
  // Forte · Dreamland of Flowers
  HeavyAttackWovenFairytale: line('Forte', 'Heavy Attack - Woven Fairytale DMG', {
    data: { multiplier: '24.86%+24.86%*19', scaling: 'atk', element: 'Spectro', type: 'Heavy', energy: 15.6, skillIcon: 'skill:1006307' },
    spends: { DreamPerfume: 300 }, // needs it full
    concerto: 30, // "gains Concerto Energy (up to 30 points) during the skill"
  }),
  HeavyAttackWovenPhantasm: line('Forte', 'Heavy Attack - Woven Phantasm DMG', {
    data: { multiplier: '21.61%*23', scaling: 'atk', element: 'Spectro', type: 'Heavy', energy: 13.8, skillIcon: 'skill:1006307' },
    spends: { DreamPerfume: 300 }, // needs it full
    concerto: 30,
  }),
  HeavyAttackFairytalesFinale: line('Forte', "Heavy Attack - Fairytale's Finale DMG", {
    data: { multiplier: '35.79%', scaling: 'hp', element: 'Spectro', type: 'Heavy', energy: 30, skillIcon: 'skill:1006307' },
    concerto: 10, // its Concerto Regen row
    changes: [{ source: Inherent.WovenScent, concerto: 15 }, { seq: 3, source: Sequence.S3, energy: 10 }], // once every 20 s (not timed)
    upgrades: [
      UPGRADE_ER,
      UPGRADE_S6,
    ],
  }),
  HeavyAttackPhantasmsEnd: line('Forte', "Heavy Attack - Phantasm's End DMG", {
    data: { multiplier: '35.79%', scaling: 'hp', element: 'Spectro', type: 'Heavy', energy: 30, skillIcon: 'skill:1006307' },
    concerto: 10,
    changes: [{ source: Inherent.WovenScent, concerto: 15 }, { seq: 3, source: Sequence.S3, energy: 10 }],
    upgrades: [
      UPGRADE_ER,
      UPGRADE_S6,
    ],
  }),
};
