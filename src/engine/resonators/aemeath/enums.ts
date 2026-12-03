import { modes } from '../define';

/**
 * Aemeath's own terms, from the game data (scripts/resonatorEnums.ts). Use these instead of typing names:
 * `source: Sequence.S2`, `mode: ResonanceMode.X`. The damage lines are in skills.ts. A name that changes in a game patch
 * fails the tests (every Row must exist in the data).
 */

/** Every other Skill Detail line (cooldowns, costs, per-stack bonuses): their labels. */
export const Value = {
  HeavyAttackAemeathSTACost: 'Heavy Attack - Aemeath STA Cost',
  MidAirAttackAemeathSTACost: 'Mid-air Attack - Aemeath STA Cost',
  HeavyAttackMechSTACost: 'Heavy Attack - Mech STA Cost',
  MidAirAttackMechSTACost: 'Mid-air Attack - Mech STA Cost',
  FormSwitchCooldown: 'Form Switch Cooldown',
  HeavenfallEdictOverdriveCooldown: 'Heavenfall Edict: Overdrive Cooldown',
  HeavenfallEdictFinaleCooldown: 'Heavenfall Edict: Finale Cooldown',
  HeavenfallEdictOverdriveResonanceCost: 'Heavenfall Edict: Overdrive Resonance Cost',
  HeavenfallEdictOverdriveConcertoRegen: 'Heavenfall Edict: Overdrive Concerto Regen',
  HeavenfallEdictFinaleConcertoRegen: 'Heavenfall Edict: Finale Concerto Regen',
  SongsAcrossTheUniverseConcertoRegen: 'Songs Across the Universe Concerto Regen',
  DebutOfMeteoricRadianceConcertoRegen: 'Debut of Meteoric Radiance Concerto Regen',
  SeraphicDuetBonusDMGPerInstance: 'Seraphic Duet Bonus DMG (Per Instance)',
} as const;

/** Sequences, as a buff's `source`. */
export const Sequence = {
  S1: 'S1 · Gilded Glimmer of the First Dawn',
  S2: 'S2 · Downy Notes of Snowfluff',
  S3: 'S3 · Fervor Sightly Burns Bright as New',
  S4: 'S4 · Ethereal Waltz on Binary Tides',
  S5: 'S5 · Voyage to the Astral Shore',
  S6: 'S6 · A Zephyr-Kissed Journey to You',
  S3BetweenTheStarsEnhanced: 'S3 · Between the Stars (enhanced)',
} as const;

/** Inherent skills, as a buff's `source`. */
export const Inherent = {
  BeforeAllSounds: 'Inherent · Before All Sounds',
  BetweenTheStars: 'Inherent · Between the Stars',
} as const;

/** Forte Circuit and its effects, as a buff's `source`. */
export const Forte = {
  ToSculptTheSilence: 'Forte · To Sculpt the Silence',
  SynchronizationRate: 'Forte · Synchronization Rate',
} as const;

/** Situations a line's numbers change in (skills.ts `changes`, the machine's `when`). */
export const When = {
  /** Instant Response and Heavenfall Edict: Unbound at once: Charged II gives 200 Synchronization Rate */
  InstantUnbound: 'In Instant Response and Unbound',
} as const;

/** Resonance Liberation and its effects, as a buff's `source`. */
export const Liberation = {
  TowardsTheDaybreak: 'Liberation · Towards the Daybreak',
} as const;

/** Resonance Skill, as a buff's `source`. */
export const ResonanceSkill = {
  SharedVoyage: 'Skill · Shared Voyage',
} as const;

/** Normal Attack, as a buff's `source`. */
export const BasicAttack = {
  InfinityCalibration: 'Basic Attack · Infinity Calibration',
} as const;

/** Intro Skill, as a buff's `source`. */
export const Intro = {
  OvertureOfDeparture: 'Intro · Overture of Departure',
} as const;

/** Outro Skill, as a buff's `source`. */
export const Outro = {
  SilentProtection: 'Outro · Silent Protection',
} as const;

/** Resonance Mode: a picker in the Buffs tab (build.conditions['c.aem.mode']). */
export const ResonanceMode = modes('c.aem.mode', 'Resonance Mode', { FusionBurst: 'Fusion Burst', TuneRupture: 'Tune Rupture' });
