import { lineOf, upgrade } from '../define';
import { Group, Mod } from '../../enums';
import { Inherent, OutroSetup, Sequence, When } from './enums';
import type { ResourceName } from './resources';

const line = lineOf<ResourceName>();

// Upgrades on several lines: each line they touch lists them in `upgrades`
const UPGRADE_SEAL = upgrade({
  seq: 0, id: 'c.suo.seal', group: Group.Self, mode: OutroSetup.SealMaster, source: Inherent.SunkenSealForgedLock,
  text: 'Seal Master: Unfurled Canopy / Whirling Thunder Basic multipliers +100%',
  mods: [{ key: Mod.MultBonus, value: 100 }],
  label: 'Unfurled Canopy and Whirling Thunder Basic Attacks',
});
const UPGRADE_S1 = upgrade({
  seq: 1, id: 'c.suo.s1', group: Group.Sequence, source: Sequence.S1,
  text: 'Intro Skill multipliers +60%',
  mods: [{ key: Mod.MultBonus, value: 60 }],
  label: 'Intro Skill',
});
const UPGRADE_S6 = upgrade({
  seq: 6, id: 'c.suo.s6', group: Group.Sequence, source: Sequence.S6,
  text: 'Engraved Heart multiplier +50%',
  mods: [{ key: Mod.MultBonus, value: 50 }],
  label: 'Engraved Heart',
});

/**
 * Suoming's skill lines: every damage line of their kit, by skill. Use them by name: `ref(Skill.X)` in the machine,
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
  // Normal · Furled Canopy
  BasicAttackStage1: line('Normal', 'Basic Attack Stage 1 DMG', {
    data: { multiplier: '31.55%', scaling: 'atk', element: 'Electro', type: 'Basic', concerto: 1.59, energy: 1.91, gauges: { 0: 120 }, skillIcon: 'skill:1006201' },
  }),
  BasicAttackStage2: line('Normal', 'Basic Attack Stage 2 DMG', {
    data: { multiplier: '15.73%*2+31.46%', scaling: 'atk', element: 'Electro', type: 'Basic', concerto: 3.19, energy: 3.8, gauges: { 0: 160 }, skillIcon: 'skill:1006201' },
  }),
  BasicAttackStage3: line('Normal', 'Basic Attack Stage 3 DMG', {
    data: { multiplier: '22.01%*3+44.02%', scaling: 'atk', element: 'Electro', type: 'Basic', concerto: 5.55, energy: 6.65, gauges: { 0: 180 }, skillIcon: 'skill:1006201' },
  }),
  BasicAttackUnfurledCanopyStage1: line('Normal', 'Basic Attack - Unfurled Canopy Stage 1 DMG', {
    data: { multiplier: '65.42%+32.71%*2', scaling: 'atk', element: 'Electro', type: 'Basic', concerto: 2.64, energy: 3.16, gauges: { 0: 120 }, skillIcon: 'skill:1006201' },
    upgrades: [
      UPGRADE_SEAL,
    ],
    changes: [{ when: When.SealMaster, source: Inherent.SunkenSealForgedLock, concerto: 5 }],
  }),
  BasicAttackUnfurledCanopyStage2: line('Normal', 'Basic Attack - Unfurled Canopy Stage 2 DMG', {
    data: { multiplier: '114.40%+38.14%*3', scaling: 'atk', element: 'Electro', type: 'Basic', concerto: 4.62, energy: 5.56, gauges: { 0: 161 }, skillIcon: 'skill:1006201' },
    upgrades: [
      UPGRADE_SEAL,
    ],
    changes: [{ when: When.SealMaster, source: Inherent.SunkenSealForgedLock, concerto: 5 }],
  }),
  BasicAttackUnfurledCanopyStage3: line('Normal', 'Basic Attack - Unfurled Canopy Stage 3 DMG', {
    data: { multiplier: '58.64%*2+58.64%*2', scaling: 'atk', element: 'Electro', type: 'Basic', concerto: 4.72, energy: 5.68, gauges: { 0: 180 }, skillIcon: 'skill:1006201' },
    upgrades: [
      UPGRADE_SEAL,
    ],
    changes: [{ when: When.SealMaster, source: Inherent.SunkenSealForgedLock, concerto: 5 }],
  }),
  BasicAttackUnfurledCanopyStage4: line('Normal', 'Basic Attack - Unfurled Canopy Stage 4 DMG', {
    data: { multiplier: '107.25%+107.25%+47.67%*3', scaling: 'atk', element: 'Electro', type: 'Basic', concerto: 7.2, energy: 8.66, gauges: { 0: 180 }, skillIcon: 'skill:1006201' },
    upgrades: [
      UPGRADE_SEAL,
    ],
    changes: [{ when: When.SealMaster, source: Inherent.SunkenSealForgedLock, concerto: 5 }],
  }),
  DodgeCounter: line('Normal', 'Dodge Counter DMG', {
    data: { multiplier: '27.66%*2+55.32%', scaling: 'atk', element: 'Electro', type: 'Basic', concerto: 5.59, energy: 6.68, gauges: { 0: 160 }, skillIcon: 'skill:1006201' },
  }),
  DodgeCounterUnfurledCanopy: line('Normal', 'Dodge Counter - Unfurled Canopy DMG', {
    data: { multiplier: '174.04%+58.02%*3', scaling: 'atk', element: 'Electro', type: 'Basic', concerto: 7.02, energy: 8.44, gauges: { 0: 161 }, skillIcon: 'skill:1006201' },
  }),
  PlungingAttack: line('Normal', 'Plunging Attack DMG', {
    data: { multiplier: '84.20%', scaling: 'atk', element: 'Electro', type: 'Basic', concerto: 4.24, energy: 5.09, skillIcon: 'skill:1006201' },
  }),
  BasicAttackUnfurledCanopyWhirlingThunderStage1: line('Normal', 'Basic Attack - Unfurled Canopy: Whirling Thunder Stage 1 DMG', {
    data: { multiplier: '73.32%+36.66%*2+73.32%+73.32%', scaling: 'atk', element: 'Electro', type: 'Basic', concerto: 5.92, energy: 7.09, gauges: { 0: 181 }, skillIcon: 'skill:1006201' },
    upgrades: [
      UPGRADE_SEAL,
    ],
    changes: [{ when: When.SealMaster, source: Inherent.SunkenSealForgedLock, concerto: 5 }],
  }),
  BasicAttackUnfurledCanopyWhirlingThunderStage2: line('Normal', 'Basic Attack - Unfurled Canopy: Whirling Thunder Stage 2 DMG', {
    data: { multiplier: '56.69%*5', scaling: 'atk', element: 'Electro', type: 'Basic', concerto: 5.75, energy: 6.85, gauges: { 0: 180 }, skillIcon: 'skill:1006201' },
    upgrades: [
      UPGRADE_SEAL,
    ],
    changes: [{ when: When.SealMaster, source: Inherent.SunkenSealForgedLock, concerto: 5 }],
  }),
  // Skill · Furled Canopy: Rift Cleaver
  ResonanceSkillFurledCanopyRiftCleaver: line('Skill', 'Resonance Skill - Furled Canopy: Rift Cleaver DMG', {
    data: { multiplier: '106.61%', scaling: 'atk', element: 'Electro', type: 'Skill', concerto: 3.07, energy: 3.68, skillIcon: 'skill:1006202' },
    changes: [{ when: When.Unison, source: Inherent.SunkenSealForgedLock, spendConcerto: 20 }], // → Seal Master
  }),
  ResonanceSkillUnfurledCanopyCrimsonGleam: line('Skill', 'Resonance Skill - Unfurled Canopy: Crimson Gleam DMG', {
    data: { multiplier: '47.25%+23.63%*2+63.00%', scaling: 'atk', element: 'Electro', type: 'Skill', concerto: 4.54, energy: 5.45, gauges: { 0: 160 }, skillIcon: 'skill:1006202' },
  }),
  // Liberation · Umbral Canopy: Miasma Lock
  ResonanceLiberationUmbralCanopyMiasmaLock: line('Liberation', 'Resonance Liberation - Umbral Canopy: Miasma Lock DMG', {
    data: { multiplier: '60.89%*8+208.76%', scaling: 'atk', element: 'Electro', type: 'Liberation', skillIcon: 'skill:1006203' },
    gains: { Delusion: 200 }, // and Unison
    upgrades: [
      {
        seq: 5, id: 'c.suo.s5', group: Group.Sequence, source: Sequence.S5,
        text: 'Miasma Lock multiplier +40%',
        mods: [{ key: Mod.MultBonus, value: 40 }],
        label: 'Umbral Canopy: Miasma Lock',
      },
    ],
  }),
  ResonanceLiberationBlightRainMiasmicThunder: line('Liberation', 'Resonance Liberation - Blight Rain, Miasmic Thunder DMG', {
    data: { multiplier: '59.65%', scaling: 'atk', element: 'Electro', type: 'Liberation', skillIcon: 'skill:1006203' },
  }),
  // Intro · Furled Canopy: Flash Rift
  IntroSkillFurledCanopyFlashRift: line('Intro', 'Intro Skill - Furled Canopy: Flash Rift DMG', {
    data: { multiplier: '110.89%*2+36.97%*4', scaling: 'atk', element: 'Electro', type: 'Basic', energy: 10, skillIcon: 'skill:1006206' },
    upgrades: [
      UPGRADE_S1,
    ],
  }),
  IntroSkillUnfurledCanopyThunderRending: line('Intro', 'Intro Skill - Unfurled Canopy: Thunder Rending DMG', {
    data: { multiplier: '131.43%+65.72%*2+131.43%+131.43%', scaling: 'atk', element: 'Electro', type: 'Basic', energy: 10, skillIcon: 'skill:1006206' },
    gains: { Delusion: 200 },
    upgrades: [
      UPGRADE_S1,
    ],
  }),
  IntroSkillFurledCanopySealedDelusionUnison: line('Intro', 'Intro Skill - Furled Canopy: Sealed Delusion (Unison) DMG', {
    data: { multiplier: '110.89%*2+36.97%*4', scaling: 'atk', element: 'Electro', type: 'Basic', energy: 10, skillIcon: 'skill:1006206' },
    changes: [{ source: Inherent.RainSoakedCovenant, concerto: 10 }], // once every 25 s (not timed)
    upgrades: [
      UPGRADE_S1,
    ],
  }),
  IntroSkillUnfurledCanopyWhirlingThunderUnison: line('Intro', 'Intro Skill - Unfurled Canopy: Whirling Thunder (Unison) DMG', {
    data: { multiplier: '131.43%+65.72%*2+131.43%+131.43%', scaling: 'atk', element: 'Electro', type: 'Basic', energy: 10, skillIcon: 'skill:1006206' },
    gains: { Delusion: 200 },
    changes: [{ source: Inherent.RainSoakedCovenant, concerto: 10 }], // once every 25 s (not timed)
    upgrades: [
      UPGRADE_S1,
    ],
  }),
  // Forte · Bound Obsession, Forged Mind
  ResonanceSkillFurledCanopySealedDelusion: line('Forte', 'Resonance Skill - Furled Canopy: Sealed Delusion DMG', {
    data: { multiplier: '62.78%*2+31.39%*4', scaling: 'atk', element: 'Electro', type: 'Basic', concerto: 7.26, energy: 8.7, skillIcon: 'skill:1006207' },
    spends: { Delusion: 800 }, // needs it full, clears it; → Deep Mind
  }),
  ResonanceSkillUnfurledCanopyUnforsakenMind: line('Forte', 'Resonance Skill - Unfurled Canopy: Unforsaken Mind DMG', {
    data: { multiplier: '152.67%', scaling: 'atk', element: 'Electro', type: 'Basic', skillIcon: 'skill:1006207' },
    // needs full Delusion; then Basic or Skill is Engraved Heart, which clears it
  }),
  BasicAttackUmbralCanopyEngravedHeart: line('Forte', 'Basic Attack - Umbral Canopy: Engraved Heart DMG', {
    data: { multiplier: '1551.41%', scaling: 'atk', element: 'Electro', type: 'Basic', skillIcon: 'skill:1006207' },
    upgrades: [
      UPGRADE_S6,
    ],
  }),
  BasicAttackUmbralCanopyEngravedHeartHold: line('Forte', 'Basic Attack - Umbral Canopy: Engraved Heart DMG (Hold)', {
    data: { multiplier: '19.40%*10+24.24%*8', scaling: 'atk', element: 'Electro', type: 'Basic', skillIcon: 'skill:1006207' },
    upgrades: [
      UPGRADE_S6,
    ],
  }),
};
