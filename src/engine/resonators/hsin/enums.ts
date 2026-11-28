import { modes } from '../define';

/**
 * Hsin's own terms, from the game data (scripts/resonatorEnums.ts). Use these instead of typing names:
 * `source: Sequence.S2`, `mode: ResonanceMode.X`. The damage lines are in skills.ts. A name that changes in a game patch
 * fails the tests (every Row must exist in the data).
 */

/** Every other Skill Detail line (cooldowns, costs, per-stack bonuses): their labels. */
export const Value = {
  HeavyAttackAnsweringFormReignAtEaseSTACost: 'Heavy Attack - Answering Form: Reign at Ease STA Cost',
  HeavyAttackAnsweringFormReignAtEaseSTACostPerSecond: 'Heavy Attack - Answering Form: Reign at Ease STA Cost per Second',
  MidAirAttackAnsweringFormReignAtEaseSTACost: 'Mid-air Attack - Answering Form: Reign at Ease STA Cost',
  HeavyAttackAnsweringFormSTACost: 'Heavy Attack - Answering Form STA Cost',
  MidAirAttackAnsweringFormSTACost: 'Mid-air Attack - Answering Form STA Cost',
  BasicAttackIlluminingFormMidAirSTACost: 'Basic Attack - Illumining Form Mid-air STA Cost',
  HeavyAttackIlluminingFormSTACost: 'Heavy Attack - Illumining Form STA Cost',
  MidAirAttackIlluminingFormSTACost: 'Mid-air Attack - Illumining Form STA Cost',
  ResonanceSkillAnsweringFormCooldown: 'Resonance Skill - Answering Form Cooldown',
  ResonanceSkillIlluminingFormCooldown: 'Resonance Skill - Illumining Form Cooldown',
  FormshiftCooldown: 'Formshift Cooldown',
  InvokedFormCooldown: 'Invoked Form Cooldown',
  PillarsAcrossHeavenResonanceCost: 'Pillars Across Heaven Resonance Cost',
  FormshiftConcertoRegen: 'Formshift Concerto Regen',
  PillarsAcrossHeavenConcertoRegen: 'Pillars Across Heaven Concerto Regen',
  IntroSkillAnsweringFormConcertoRegen: 'Intro Skill - Answering Form Concerto Regen',
  IntroSkillAnsweringFormManifoldUnisonConcertoRegen: 'Intro Skill - Answering Form: Manifold Unison Concerto Regen',
  IntroSkillIlluminingFormConcertoRegen: 'Intro Skill - Illumining Form Concerto Regen',
  IntroSkillIlluminingFormManifoldUnisonConcertoRegen: 'Intro Skill - Illumining Form: Manifold Unison Concerto Regen',
  ResonanceSkillIlluminingFormPillarsAlignedCooldown: 'Resonance Skill - Illumining Form: Pillars Aligned Cooldown',
  HeavyAttackAnsweringFormRealmWandererSTACost: 'Heavy Attack - Answering Form: Realm Wanderer STA Cost',
  HeavyAttackAnsweringFormRealmProtectorSTACost: 'Heavy Attack - Answering Form: Realm Protector STA Cost',
  HeavyAttackIlluminingFormBeholdingAllHorizonsSTACost: 'Heavy Attack - Illumining Form: Beholding All Horizons STA Cost',
  HeavyAttackIlluminingFormStillingAllHorizonsSTACost: 'Heavy Attack - Illumining Form: Stilling All Horizons STA Cost',
} as const;

/** Sequences, as a buff's `source`. */
export const Sequence = {
  S1: 'S1 · A Boat to Cross the Rising Tide',
  S2: 'S2 · To Wake Is to Wonder What I Am',
  S3: 'S3 · A Dream of Return Among the Hills',
  S4: 'S4 · A River of Lanterns, a River of Wishes',
  S5: 'S5 · Forms Turn as the Heart Wills',
  S6: 'S6 · The Moon Owes Its Light to the Living',
} as const;

/** Inherent skills, as a buff's `source`. */
export const Inherent = {
  TidesOfSuccession: 'Inherent · Tides of Succession',
  GleaningSimpleJoys: 'Inherent · Gleaning Simple Joys',
} as const;

/** Forte Circuit and its effects, as a buff's `source`. */
export const Forte = {
  FormsTurnHeartAbides: 'Forte · Forms Turn, Heart Abides',
} as const;

/** Resonance Liberation and its effects, as a buff's `source`. */
export const Liberation = {
  NexusAlight: 'Liberation · Nexus Alight',
} as const;

/** Resonance Skill, as a buff's `source`. */
export const ResonanceSkill = {
  HeartwardByMoon: 'Skill · Heartward by Moon',
} as const;

/** Normal Attack, as a buff's `source`. */
export const BasicAttack = {
  ManifoldBloom: 'Basic Attack · Manifold Bloom',
} as const;

/** Intro Skill, as a buff's `source`. */
export const Intro = {
  GlanceOnAWhim: 'Intro · Glance on a Whim',
} as const;

/** Outro Skill, as a buff's `source`. */
export const Outro = {
  HerselfAThousandLanterns: 'Outro · Herself a Thousand Lanterns',
} as const;

/** Other buff sources of this kit. */
export const OtherSource = {
  ResonanceModeUnisonUnisonBoon: 'Resonance Mode - Unison · Unison Boon',
} as const;

/** Resonance Mode: a picker in the Buffs tab (build.conditions['c.hsin.mode']). */
export const ResonanceMode = modes('c.hsin.mode', 'Resonance Mode', { ElectroFlare: 'Electro Flare', Unison: 'Unison' });

/** Situations the rotation machine tracks that change a skill line's numbers (skills.ts `changes` with `when`). */
export const When = {
  FirstCollapse: "the Modular Heartlock's first collapse after Formshift, in Resonance Mode - Electro Flare",
} as const;
