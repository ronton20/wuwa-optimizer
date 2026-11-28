import { row } from '../define';

/**
 * Rover: Electro's own terms, from the game data (scripts/resonatorEnums.ts). Use these instead of typing names:
 * `source: Sequence.S2`, `mode: ResonanceMode.X`. The damage lines are in skills.ts. A name that changes in a game patch
 * fails the tests (every Row must exist in the data).
 */

/** Every damage row (Skill Detail line with hits), by skill. */
export const Row = {
  // Normal · Deterrence
  BasicAttackStage1: row('Normal', 'Basic Attack Stage 1 DMG'),
  BasicAttackStage2: row('Normal', 'Basic Attack Stage 2 DMG'),
  BasicAttackStage3: row('Normal', 'Basic Attack Stage 3 DMG'),
  BasicAttackStage4: row('Normal', 'Basic Attack Stage 4 DMG'),
  BasicAttackRiposteStrike: row('Normal', 'Basic Attack - Riposte Strike DMG'),
  BasicAttackRiposteStrikeCrumble: row('Normal', 'Basic Attack - Riposte Strike: Crumble DMG'),
  MidAirAttackHavocStage1: row('Normal', 'Mid-air Attack - Havoc Stage 1 DMG'),
  MidAirAttackHavocStage2: row('Normal', 'Mid-air Attack - Havoc Stage 2 DMG'),
  MidAirAttackHavocStage3: row('Normal', 'Mid-air Attack - Havoc Stage 3 DMG'),
  MidAirAttack: row('Normal', 'Mid-air Attack DMG'),
  DodgeCounter: row('Normal', 'Dodge Counter DMG'),
  MidAirDodgeCounter: row('Normal', 'Mid-air Dodge Counter DMG'),
  // Skill · Thunderclap
  Thunderclap: row('Skill', 'Skill DMG'),
  BasicAttackRepel: row('Skill', 'Basic Attack - Repel DMG'),
  // Liberation · Ultimate Tactics
  UltimateTactics: row('Liberation', 'Skill DMG'),
  // Intro · Thunderous Fury
  ThunderousFury: row('Intro', 'Skill DMG'),
  // Forte · Myriad Omens' Mandate
  Overshock: row('Forte', 'Overshock DMG'),
  ThrumOfAllSoundsSpectroStage1: row('Forte', 'Thrum of All Sounds: Spectro Stage 1 DMG'),
  ThrumOfAllSoundsSpectroStage2: row('Forte', 'Thrum of All Sounds: Spectro Stage 2 DMG'),
  ThrumOfAllSoundsSpectroStage3: row('Forte', 'Thrum of All Sounds: Spectro Stage 3 DMG'),
  ThrumOfAllSoundsHavocStage1: row('Forte', 'Thrum of All Sounds: Havoc Stage 1 DMG'),
  ThrumOfAllSoundsHavocStage2: row('Forte', 'Thrum of All Sounds: Havoc Stage 2 DMG'),
  ThrumOfAllSoundsHavocStage3: row('Forte', 'Thrum of All Sounds: Havoc Stage 3 DMG'),
  ThrumOfAllSoundsSilencingBlade: row('Forte', 'Thrum of All Sounds: Silencing Blade DMG'),
  ThrumOfAllSoundsAero: row('Forte', 'Thrum of All Sounds: Aero DMG'),
  ThrumOfAllSoundsHavocMidAirAttackStage1: row('Forte', 'Thrum of All Sounds: Havoc Mid-air Attack Stage 1 DMG'),
  ThrumOfAllSoundsHavocMidAirAttackStage2: row('Forte', 'Thrum of All Sounds: Havoc Mid-air Attack Stage 2 DMG'),
  ThrumOfAllSoundsHavocMidAirAttackStage3: row('Forte', 'Thrum of All Sounds: Havoc Mid-air Attack Stage 3 DMG'),
  ThrumOfAllSoundsAeroMidAirAttackStage1: row('Forte', 'Thrum of All Sounds: Aero Mid-air Attack Stage 1 DMG'),
  ThrumOfAllSoundsAeroMidAirAttackStage2: row('Forte', 'Thrum of All Sounds: Aero Mid-air Attack Stage 2 DMG'),
  ThrumOfAllSoundsAeroPlungingAttack: row('Forte', 'Thrum of All Sounds: Aero Plunging Attack DMG'),
  ThunderBane: row('Forte', 'Thunder Bane DMG'),
} as const;

/** Every other Skill Detail line (cooldowns, costs, per-stack bonuses): their labels. */
export const Value = {
  MidAirAttackSTACost: 'Mid-air Attack STA Cost',
  ParryStanceActivationSTACost: 'Parry Stance Activation STA Cost',
  ParryStanceSTACostPerSecond: 'Parry Stance STA Cost per Second',
  DodgeFlickerSTACost: 'Dodge: Flicker STA Cost',
  MidAirDodgeCounterSTACost: 'Mid-air Dodge Counter STA Cost',
  SkillCooldown: 'Cooldown',
  LiberationCooldown: 'Cooldown',
  ResonanceCost: 'Resonance Cost',
  LiberationConcertoRegen: 'Concerto Regen',
  IntroConcertoRegen: 'Concerto Regen',
  ThrumOfAllSoundsAeroMidAirAttackHealing: 'Thrum of All Sounds: Aero Mid-air Attack Healing',
  OvershockCooldown: 'Overshock Cooldown',
} as const;

/** Sequences, as a buff's `source`. */
export const Sequence = {
  S1: 'S1 · Celestial Ingenuity',
  S2: 'S2 · Thousandfold Artifice',
  S3: 'S3 · Alchemy of Wonders',
  S4: 'S4 · Earthquaking Rumble',
  S5: 'S5 · Principle of Change',
  S6: "S6 · Mind's Depths in a Casket",
} as const;

/** Inherent skills, as a buff's `source`. */
export const Inherent = {
  Decipher: 'Inherent · Decipher',
  Regression: 'Inherent · Regression',
} as const;

/** Forte Circuit and its effects, as a buff's `source`. */
export const Forte = {
  MyriadOmensMandate: "Forte · Myriad Omens' Mandate",
  Overshock: 'Forte · Overshock',
} as const;

/** Resonance Liberation and its effects, as a buff's `source`. */
export const Liberation = {
  UltimateTactics: 'Liberation · Ultimate Tactics',
} as const;

/** Resonance Skill, as a buff's `source`. */
export const ResonanceSkill = {
  Thunderclap: 'Skill · Thunderclap',
} as const;

/** Normal Attack, as a buff's `source`. */
export const BasicAttack = {
  Deterrence: 'Basic Attack · Deterrence',
} as const;

/** Intro Skill, as a buff's `source`. */
export const Intro = {
  ThunderousFury: 'Intro · Thunderous Fury',
} as const;

/** Outro Skill, as a buff's `source`. */
export const Outro = {
  RumblingThunders: 'Outro · Rumbling Thunders',
} as const;

/** Buttons only this kit has (rotation steps store these ids). */
export const KitButton = {
  /** held Resonance Skill: held Overshock, Thrum of All Sounds: Aero / Aero Plunging Attack */
  HoldSkill: 'hold',
} as const;

/** Situations the rotation machine tracks that change a skill line's numbers (skills.ts `changes` with `when`). */
export const When = {
  Held: 'held (Resonance Skill held down)',
} as const;
