import { row } from '../define';

/**
 * Hiyuki's own terms, from the game data (scripts/resonatorEnums.ts). Use these instead of typing names:
 * `source: Sequence.S2`, `mode: ResonanceMode.X`. The damage lines are in skills.ts. A name that changes in a game patch
 * fails the tests (every Row must exist in the data).
 */

/** Every damage row (Skill Detail line with hits), by skill. */
export const Row = {
  // Normal · Flaming Sakura Blade Art
  BasicAttackPresentSelfStage1: row('Normal', 'Basic Attack - Present Self Stage 1 DMG'),
  BasicAttackPresentSelfStage2: row('Normal', 'Basic Attack - Present Self Stage 2 DMG'),
  BasicAttackPresentSelfStage3: row('Normal', 'Basic Attack - Present Self Stage 3 DMG'),
  HeavyAttackFrostSplinterPresentSelf: row('Normal', 'Heavy Attack - Frost Splinter: Present Self DMG'),
  MidAirAttackPresentSelf: row('Normal', 'Mid-air Attack - Present Self DMG'),
  DodgeCounterPresentSelf: row('Normal', 'Dodge Counter - Present Self DMG'),
  BasicAttackForeclaimedSelfStage1: row('Normal', 'Basic Attack - Foreclaimed Self Stage 1 DMG'),
  BasicAttackForeclaimedSelfStage2: row('Normal', 'Basic Attack - Foreclaimed Self Stage 2 DMG'),
  BasicAttackForeclaimedSelfStage3: row('Normal', 'Basic Attack - Foreclaimed Self Stage 3 DMG'),
  BasicAttackForeclaimedSelfStage4: row('Normal', 'Basic Attack - Foreclaimed Self Stage 4 DMG'),
  BasicAttackForeclaimedSelfStage5: row('Normal', 'Basic Attack - Foreclaimed Self Stage 5 DMG'),
  HeavyAttackForeclaimedSelf: row('Normal', 'Heavy Attack - Foreclaimed Self DMG'),
  HeavyAttackBitterfrostForeclaimedSelf: row('Normal', 'Heavy Attack - Bitterfrost: Foreclaimed Self DMG'),
  MidAirAttackForeclaimedSelfStage1: row('Normal', 'Mid-air Attack - Foreclaimed Self Stage 1 DMG'),
  MidAirAttackForeclaimedSelfStage2: row('Normal', 'Mid-air Attack - Foreclaimed Self Stage 2 DMG'),
  MidAirPlungingAttackForeclaimedSelf: row('Normal', 'Mid-air Plunging Attack - Foreclaimed Self DMG'),
  DodgeCounterForeclaimedSelf: row('Normal', 'Dodge Counter - Foreclaimed Self DMG'),
  // Skill · Frostblight
  ResonanceSkillPresentSelf: row('Skill', 'Resonance Skill - Present Self DMG'),
  FrostblightJadeCleave: row('Skill', 'Frostblight: Jade Cleave DMG'),
  FrostblightPetalfall: row('Skill', 'Frostblight: Petalfall DMG'),
  // Liberation · Foreclaiming
  ForeclaimingInwardVision: row('Liberation', 'Foreclaiming: Inward Vision DMG'),
  ForeclaimingBladeLiberationBase: row('Liberation', 'Foreclaiming: Blade Liberation Base DMG'),
  // Intro · Frostedge
  Frostedge: row('Intro', 'Skill DMG'),
  // Forte · Everfrost Dominion
  BasicAttackIai: row('Forte', 'Basic Attack - Iai DMG'),
} as const;

/** Every other Skill Detail line (cooldowns, costs, per-stack bonuses): their labels. */
export const Value = {
  HeavyAttackFrostSplinterPresentSelfSTACost: 'Heavy Attack - Frost Splinter: Present Self STA Cost',
  MidAirAttackPresentSelfSTACost: 'Mid-air Attack - Present Self STA Cost',
  HoldBreathSTACostPerSecond: 'Hold Breath STA Cost per second',
  HeavyAttackForeclaimedSelfSTACost: 'Heavy Attack - Foreclaimed Self STA Cost',
  HeavyAttackBitterfrostForeclaimedSelfSTACost: 'Heavy Attack - Bitterfrost: Foreclaimed Self STA Cost',
  MidAirAttackForeclaimedSelfStage1STACost: 'Mid-air Attack - Foreclaimed Self Stage 1 STA Cost',
  MidAirAttackForeclaimedSelfStage2STACost: 'Mid-air Attack - Foreclaimed Self Stage 2 STA Cost',
  MidAirPlungingAttackForeclaimedSelfSTACost: 'Mid-air Plunging Attack - Foreclaimed Self STA Cost',
  HeavyAttackBitterfrostForeclaimedSelfConcertoRegen: 'Heavy Attack - Bitterfrost: Foreclaimed Self Concerto Regen',
  ResonanceSkillPresentSelfCooldown: 'Resonance Skill - Present Self Cooldown',
  FrostblightJadeCleavePetalfallCooldown: 'Frostblight: Jade Cleave/Petalfall Cooldown',
  TotalForeclaimingBladeLiberationDMGIncreasePerSnowforgedBlade: 'Total Foreclaiming: Blade Liberation DMG Increase per Snowforged Blade',
  ForeclaimingInwardVisionCooldown: 'Foreclaiming: Inward Vision Cooldown',
  ForeclaimingBladeLiberationCooldown: 'Foreclaiming: Blade Liberation Cooldown',
  ForeclaimingBladeLiberationResonanceCost: 'Foreclaiming: Blade Liberation Resonance Cost',
  ForeclaimingInwardVisionConcertoRegen: 'Foreclaiming: Inward Vision Concerto Regen',
  ForeclaimingBladeLiberationConcertoRegen: 'Foreclaiming: Blade Liberation Concerto Regen',
  ConcertoRegen: 'Concerto Regen',
  IaiStanceSTACost: 'Iai Stance STA Cost',
} as const;

/** Sequences, as a buff's `source`. */
export const Sequence = {
  S1: 'S1 · Springless',
  S2: 'S2 · To Burn Cold in Silence',
  S3: 'S3 · No Self, No Bound',
  S4: 'S4 · Like Reeds on Tides',
  S5: 'S5 · Vessel of Thousand Wishes',
  S6: 'S6 · Into a Night Without End',
} as const;

/** Inherent skills, as a buff's `source`. */
export const Inherent = {
  FineSnow: 'Inherent · Fine Snow',
  EphemeralRealm: 'Inherent · Ephemeral Realm',
} as const;

/** Forte Circuit and its effects, as a buff's `source`. */
export const Forte = {
  EverfrostDominion: 'Forte · Everfrost Dominion',
} as const;

/** Resonance Liberation and its effects, as a buff's `source`. */
export const Liberation = {
  Foreclaiming: 'Liberation · Foreclaiming',
} as const;

/** Resonance Skill, as a buff's `source`. */
export const ResonanceSkill = {
  Frostblight: 'Skill · Frostblight',
} as const;

/** Normal Attack, as a buff's `source`. */
export const BasicAttack = {
  FlamingSakuraBladeArt: 'Basic Attack · Flaming Sakura Blade Art',
} as const;

/** Intro Skill, as a buff's `source`. */
export const Intro = {
  Frostedge: 'Intro · Frostedge',
} as const;

/** Outro Skill, as a buff's `source`. */
export const Outro = {
  SnowlightBlessing: 'Outro · Snowlight Blessing',
} as const;

/** Buttons only this kit has (rotation steps store these ids). */
export const KitButton = {
  /** Iai Stance (0 s): Basic is then Iai */
  IaiStance: 'stance',
  /** older rotations: Iai Stance + Iai in one step */
  Iai: 'iai',
} as const;

/** Situations the rotation machine tracks that change a skill line's numbers (skills.ts `changes` with `when`). */
export const When = {
  AfterResonanceSkill: 'after her Resonance Skill (Present Self)',
  S2NextSkills: 'S2: one of the next 2 Jade Cleave / Petalfall',
  S1AfterInwardVision: 'S1: one of the first 2 Foreclaimed Basics after Inward Vision',
  WithFrosthardenIai: 'holding a Frostharden Iai',
} as const;
