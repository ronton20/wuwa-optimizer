import { lineOf, stacks, upgrade } from '../define';
import { Group, Mod, NegativeStatus, Stat } from '../../enums';
import { Forte, ResonanceMode, Sequence, When } from './enums';
import type { ResourceName } from './resources';

const line = lineOf<ResourceName>();

// Upgrades on several lines: each line they touch lists them in `upgrades`
const UPGRADE_S1 = upgrade({
  seq: 1, id: 'c.hsin.s1', group: Group.Sequence, mode: ResonanceMode.Unison, source: Sequence.S1,
  text: 'Manifold Unison Intro multipliers +15%',
  mods: [{ key: Mod.MultBonus, value: 15 }],
  label: 'Intro Skill - Manifold Unison',
});
const UPGRADE_S1BOON = upgrade({
  seq: 1, id: 'c.hsin.s1boon', group: Group.Sequence, mode: ResonanceMode.Unison, source: Sequence.S1,
  text: 'Manifold Unison Intro multipliers +10% per Unison Boon (max 4)',
  condition: stacks('Unison Boon stacks', 2, { key: 'c.hsin.boon' }),
  mods: [{ key: Mod.MultBonus, value: 10 }],
  label: 'Intro Skill - Manifold Unison',
});
const UPGRADE_S2 = upgrade({
  seq: 2, id: 'c.hsin.s2', group: Group.Sequence, source: Sequence.S2,
  text: 'Realm Wanderer / Protector and Beholding / Stilling All Horizons multipliers +60%',
  mods: [{ key: Mod.MultBonus, value: 60 }],
  label: 'Forte Heavy Attacks',
});

/**
 * Hsin's skill lines: every damage line of their kit, by skill. Use them by name: `ref(Skill.X)` in the machine,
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
  // Normal · Manifold Bloom
  BasicAttackAnsweringFormStage1: line('Normal', 'Basic Attack - Answering Form Stage 1 DMG', {
    data: { multiplier: '27.84%+41.76%', scaling: 'atk', element: 'Electro', type: 'Basic', concerto: 2, energy: 1.25, skillIcon: 'skill:1006101' },
    gains: { AnsweringHeart: 10 }, // estimate (see resources.ts)
  }),
  BasicAttackAnsweringFormStage2: line('Normal', 'Basic Attack - Answering Form Stage 2 DMG', {
    data: { multiplier: '15.15%*2+68.14%+53.00%', scaling: 'atk', element: 'Electro', type: 'Basic', concerto: 4.37, energy: 2.75, skillIcon: 'skill:1006101' },
    gains: { AnsweringHeart: 10 }, // estimate
  }),
  BasicAttackAnsweringFormStage3: line('Normal', 'Basic Attack - Answering Form Stage 3 DMG', {
    data: { multiplier: '31.51%*2+23.63%*2+47.26%', scaling: 'atk', element: 'Electro', type: 'Basic', concerto: 2.4, energy: 2.85, skillIcon: 'skill:1006101' },
    gains: { AnsweringHeart: 10 }, // estimate
  }),
  BasicAttackAnsweringFormStage4: line('Normal', 'Basic Attack - Answering Form Stage 4 DMG', {
    data: { multiplier: '39.72%+39.72%+119.15%', scaling: 'atk', element: 'Electro', type: 'Basic', concerto: 7.85, energy: 3.59, skillIcon: 'skill:1006101' },
    gains: { AnsweringHeart: 10 }, // estimate
  }),
  HeavyAttackAnsweringFormReignAtEase: line('Normal', 'Heavy Attack - Answering Form: Reign at Ease DMG', {
    data: { multiplier: '27.84%*25', scaling: 'atk', element: 'Electro', type: 'Basic', concerto: 20, energy: 12.5, skillIcon: 'skill:1006101' },
  }),
  MidAirAttackAnsweringFormReignAtEase: line('Normal', 'Mid-air Attack - Answering Form: Reign at Ease DMG', {
    data: { multiplier: '22.44%', scaling: 'atk', element: 'Electro', type: 'Basic', concerto: 0.65, energy: 0.41, skillIcon: 'skill:1006101' },
  }),
  HeavyAttackAnsweringForm: line('Normal', 'Heavy Attack - Answering Form DMG', {
    data: { multiplier: '10.28%+20.55%+10.28%+20.55%*3', scaling: 'atk', element: 'Electro', type: 'Heavy', concerto: 3, energy: 1.86, skillIcon: 'skill:1006101' },
  }),
  MidAirAttackAnsweringForm: line('Normal', 'Mid-air Attack - Answering Form DMG', {
    data: { multiplier: '22.44%', scaling: 'atk', element: 'Electro', type: 'Basic', concerto: 0.65, energy: 0.41, skillIcon: 'skill:1006101' },
  }),
  DodgeCounterAnsweringForm: line('Normal', 'Dodge Counter - Answering Form DMG', {
    data: { multiplier: '44.98%*2+67.47%+67.47%', scaling: 'atk', element: 'Electro', type: 'Basic', concerto: 6.48, energy: 4.06, skillIcon: 'skill:1006101' },
  }),
  BasicAttackIlluminingFormStage1: line('Normal', 'Basic Attack - Illumining Form Stage 1 DMG', {
    data: { multiplier: '12.55%*2+37.65%', scaling: 'atk', element: 'Electro', type: 'Basic', concerto: 1.83, energy: 1.14, skillIcon: 'skill:1006101' },
    gains: { IlluminingHeart: 30 }, // estimate
  }),
  BasicAttackIlluminingFormModularHeartlock: line('Normal', 'Basic Attack - Illumining Form: Modular Heartlock DMG', {
    data: { multiplier: '20.92%*2', scaling: 'atk', element: 'Electro', type: 'Basic', concerto: 1.22, energy: 0.76, skillIcon: 'skill:1006101' },
    changes: [{ when: When.FirstCollapse, source: Forte.FormsTurnHeartAbides, gains: { IlluminingHeart: 150 } }],
  }),
  BasicAttackIlluminingFormStage2: line('Normal', 'Basic Attack - Illumining Form Stage 2 DMG', {
    data: { multiplier: '34.80%*2', scaling: 'atk', element: 'Electro', type: 'Basic', concerto: 2, energy: 1.26, skillIcon: 'skill:1006101' },
    gains: { IlluminingHeart: 30 }, // estimate
  }),
  BasicAttackIlluminingFormStage3: line('Normal', 'Basic Attack - Illumining Form Stage 3 DMG', {
    data: { multiplier: '9.11%*4+18.21%*2+27.31%*4', scaling: 'atk', element: 'Electro', type: 'Basic', concerto: 5.3, energy: 3.34, skillIcon: 'skill:1006101' },
    gains: { IlluminingHeart: 30 }, // estimate
  }),
  HeavyAttackIlluminingForm: line('Normal', 'Heavy Attack - Illumining Form DMG', {
    data: { multiplier: '53.93%*2', scaling: 'atk', element: 'Electro', type: 'Heavy', concerto: 3.1, energy: 1.94, skillIcon: 'skill:1006101' },
  }),
  UpwardCutIlluminingForm: line('Normal', 'Upward Cut - Illumining Form DMG', {
    data: { multiplier: '35.03%+52.54%', scaling: 'atk', element: 'Electro', type: 'Basic', concerto: 2.53, energy: 1.58, skillIcon: 'skill:1006101' },
  }),
  MidAirAttackIlluminingForm: line('Normal', 'Mid-air Attack - Illumining Form DMG', {
    data: { multiplier: '13.47%+8.98%', scaling: 'atk', element: 'Electro', type: 'Basic', concerto: 0.65, energy: 0.42, skillIcon: 'skill:1006101' },
  }),
  DodgeCounterIlluminingForm: line('Normal', 'Dodge Counter - Illumining Form DMG', {
    data: { multiplier: '95.68%*2', scaling: 'atk', element: 'Electro', type: 'Basic', concerto: 5.5, energy: 3.44, skillIcon: 'skill:1006101' },
  }),
  BasicAttackIlluminingFormPillarsAlignedStage1: line('Normal', 'Basic Attack - Illumining Form: Pillars Aligned Stage 1 DMG', {
    data: { multiplier: '28.86%*3', scaling: 'atk', element: 'Electro', type: 'Basic', concerto: 2.49, energy: 1.56, skillIcon: 'skill:1006101' },
    spends: { IlluminingHeart: 75 }, // estimate
  }),
  BasicAttackIlluminingFormPillarsAlignedStage2: line('Normal', 'Basic Attack - Illumining Form: Pillars Aligned Stage 2 DMG', {
    data: { multiplier: '38.23%*3', scaling: 'atk', element: 'Electro', type: 'Basic', concerto: 3.3, energy: 2.07, skillIcon: 'skill:1006101' },
    spends: { IlluminingHeart: 75 }, // estimate
  }),
  BasicAttackIlluminingFormPillarsAlignedStage3: line('Normal', 'Basic Attack - Illumining Form: Pillars Aligned Stage 3 DMG', {
    data: { multiplier: '21.35%*5', scaling: 'atk', element: 'Electro', type: 'Basic', concerto: 3.1, energy: 1.95, skillIcon: 'skill:1006101' },
    spends: { IlluminingHeart: 75 }, // estimate
  }),
  BasicAttackIlluminingFormPillarsAlignedStage4: line('Normal', 'Basic Attack - Illumining Form: Pillars Aligned Stage 4 DMG', {
    data: { multiplier: '16.64%*7+49.90%', scaling: 'atk', element: 'Electro', type: 'Basic', concerto: 4.8, energy: 3, skillIcon: 'skill:1006101' },
    spends: { IlluminingHeart: 75 }, // estimate
  }),
  DodgeCounterIlluminingFormPillarsAligned: line('Normal', 'Dodge Counter - Illumining Form: Pillars Aligned DMG', {
    data: { multiplier: '66.07%*3', scaling: 'atk', element: 'Electro', type: 'Basic', concerto: 5.7, energy: 3.57, skillIcon: 'skill:1006101' },
  }),
  // Skill · Heartward by Moon
  ResonanceSkillAnsweringForm: line('Skill', 'Resonance Skill - Answering Form DMG', {
    data: { multiplier: '25.06%+25.06%+25.06%+16.71%*2+58.46%', scaling: 'atk', element: 'Electro', type: 'Skill', concerto: 2.4, energy: 3, skillIcon: 'skill:1006102' },
    gains: { AnsweringHeart: 15 }, // estimate
  }),
  ResonanceSkillIlluminingForm: line('Skill', 'Resonance Skill - Illumining Form DMG', {
    data: { multiplier: '11.14%*4+178.14%', scaling: 'atk', element: 'Electro', type: 'Skill', concerto: 6.4, energy: 4, skillIcon: 'skill:1006102' },
    gains: { IlluminingHeart: 60 }, // estimate
  }),
  // Liberation · Nexus Alight
  PillarsAcrossHeaven: line('Liberation', 'Pillars Across Heaven DMG', {
    data: { multiplier: '80.51%+90.57%+60.38%+100.64%+70.45%+1610.12%', scaling: 'atk', element: 'Electro', type: 'Skill', skillIcon: 'skill:1006103' },
    upgrades: [
      {
        seq: 3, id: 'c.hsin.s3', group: Group.Sequence, source: Sequence.S3,
        text: 'Pillars Across Heaven multiplier +70%',
        mods: [{ key: Mod.MultBonus, value: 70 }],
        label: 'Pillars Across Heaven',
      },
      {
        seq: 3, id: 'c.hsin.s3uni', group: Group.Sequence, mode: ResonanceMode.Unison, source: Sequence.S3,
        text: 'Pillars Across Heaven Crit. DMG +20%',
        mods: [{ key: Stat.CritDmg, value: 20 }],
        label: 'Pillars Across Heaven',
      },
      {
        seq: 3, id: 'c.hsin.s3boon', group: Group.Sequence, mode: ResonanceMode.Unison, source: Sequence.S3,
        text: 'Pillars Across Heaven Crit. DMG +15% per Unison Boon (max 4)',
        condition: stacks('Unison Boon stacks', 2, { key: 'c.hsin.boon' }),
        mods: [{ key: Stat.CritDmg, value: 15 }],
        label: 'Pillars Across Heaven',
      },
    ],
  }),
  SoaringPillar: line('Liberation', 'Soaring Pillar DMG', {
    data: { multiplier: '11.37%', scaling: 'atk', element: 'Electro', type: 'Liberation', skillIcon: 'skill:1006103' },
  }),
  // Intro · Glance on a Whim
  IntroSkillAnsweringFormInResonanceModeElectroFlare: line('Intro', 'Intro Skill - Answering Form DMG in Resonance Mode - Electro Flare', {
    data: { multiplier: '7.88%*2+7.88%*2+126.02%', scaling: 'atk', element: 'Electro', type: 'Intro', concerto: 4.55, energy: 10, skillIcon: 'skill:1006106' },
    inflicts: { status: NegativeStatus.ElectroFlare, stacks: 1 },
    gains: { AnsweringHeart: 60 },
  }),
  IntroSkillAnsweringFormInResonanceModeUnison: line('Intro', 'Intro Skill - Answering Form DMG in Resonance Mode - Unison', {
    data: { multiplier: '10.28%+20.55%+10.28%+20.55%*3', scaling: 'atk', element: 'Electro', type: 'Intro', concerto: 3, energy: 7.5, skillIcon: 'skill:1006106' },
    gains: { AnsweringHeart: 60 },
  }),
  IntroSkillAnsweringFormManifoldUnison: line('Intro', 'Intro Skill - Answering Form: Manifold Unison DMG', {
    data: { multiplier: '60.59%+121.18%+60.59%+121.18%*3', scaling: 'atk', element: 'Electro', type: 'Skill', concerto: 3, energy: 7.5, skillIcon: 'skill:1006106' },
    gains: { AnsweringHeart: 60 },
    upgrades: [
      UPGRADE_S1,
      UPGRADE_S1BOON,
    ],
  }),
  IntroSkillIlluminingFormInResonanceModeElectroFlare: line('Intro', 'Intro Skill - Illumining Form DMG in Resonance Mode - Electro Flare', {
    data: { multiplier: '11.42%*4+11.42%*2+39.97%*4', scaling: 'atk', element: 'Electro', type: 'Intro', concerto: 6.58, energy: 10, skillIcon: 'skill:1006106' },
    inflicts: { status: NegativeStatus.ElectroFlare, stacks: 1 },
    gains: { IlluminingHeart: 30 }, // estimate
  }),
  IntroSkillIlluminingFormInResonanceModeUnison: line('Intro', 'Intro Skill - Illumining Form DMG in Resonance Mode - Unison', {
    data: { multiplier: '56.59%*4+5.66%+11.32%*2+14.15%*2', scaling: 'atk', element: 'Electro', type: 'Intro', concerto: 8.17, energy: 7.51, skillIcon: 'skill:1006106' },
    gains: { IlluminingHeart: 300 }, // goes straight into Mechanism Dominion
  }),
  IntroSkillIlluminingFormManifoldUnison: line('Intro', 'Intro Skill - Illumining Form: Manifold Unison DMG', {
    data: { multiplier: '157.22%*4+15.73%+31.45%*2+39.31%*2', scaling: 'atk', element: 'Electro', type: 'Skill', concerto: 13.17, energy: 7.51, skillIcon: 'skill:1006106' },
    gains: { IlluminingHeart: 300 },
    upgrades: [
      UPGRADE_S1,
      UPGRADE_S1BOON,
    ],
  }),
  // Outro · Herself a Thousand Lanterns
  HerselfAThousandLanterns: line('Outro', 'Herself a Thousand Lanterns DMG', {
    data: { multiplier: '100%', scaling: 'atk', element: 'Electro', type: 'Outro', skillIcon: 'skill:1006109' },
  }),
  // Forte · Forms Turn, Heart Abides
  HeavyAttackAnsweringFormRealmWanderer: line('Forte', 'Heavy Attack - Answering Form: Realm Wanderer DMG', {
    data: { multiplier: '45.65%+11.42%*6+456.45%', scaling: 'atk', element: 'Electro', type: 'Skill', concerto: 8.64, energy: 5.39, skillIcon: 'skill:1006107' },
    spends: { AnsweringHeart: 100 },
    upgrades: [
      UPGRADE_S2,
    ],
  }),
  HeavyAttackAnsweringFormRealmProtector: line('Forte', 'Heavy Attack - Answering Form: Realm Protector DMG', {
    data: { multiplier: '99.32%+24.83%*6+993.15%', scaling: 'atk', element: 'Electro', type: 'Skill', concerto: 8.64, energy: 13.39, skillIcon: 'skill:1006107' },
    inflicts: { status: NegativeStatus.ElectroFlare, stacks: 1 },
    spends: { AnsweringHeart: 100 },
    upgrades: [
      UPGRADE_S2,
    ],
  }),
  HeavyAttackIlluminingFormBeholdingAllHorizons: line('Forte', 'Heavy Attack - Illumining Form: Beholding All Horizons DMG', {
    data: { multiplier: '10.27%*4+369.70%', scaling: 'atk', element: 'Electro', type: 'Skill', energy: 2.09, skillIcon: 'skill:1006107' },
    upgrades: [
      UPGRADE_S2,
    ],
  }),
  HeavyAttackIlluminingFormStillingAllHorizons: line('Forte', 'Heavy Attack - Illumining Form: Stilling All Horizons DMG', {
    data: { multiplier: '27.05%*4+973.49%', scaling: 'atk', element: 'Electro', type: 'Skill', energy: 14.09, skillIcon: 'skill:1006107' },
    inflicts: { status: NegativeStatus.ElectroFlare, stacks: 5 },
    upgrades: [
      UPGRADE_S2,
    ],
  }),
  ResonanceSkillIlluminingFormPillarsAligned: line('Forte', 'Resonance Skill - Illumining Form: Pillars Aligned DMG', {
    data: { multiplier: '179.43%*4+17.95%+35.89%*2+44.86%*2', scaling: 'atk', element: 'Electro', type: 'Skill', concerto: 13.17, energy: 5.13, skillIcon: 'skill:1006107' },
    inflicts: { status: NegativeStatus.ElectroFlare, stacks: 5 },
  }),
};
