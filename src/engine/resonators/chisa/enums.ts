
/**
 * Chisa's own terms, from the game data (scripts/resonatorEnums.ts). Use these instead of typing names:
 * `source: Sequence.S2`, `mode: ResonanceMode.X`. The damage lines are in skills.ts. A name that changes in a game patch
 * fails the tests (every Row must exist in the data).
 */

/** Every other Skill Detail line (cooldowns, costs, per-stack bonuses): their labels. */
export const Value = {
  DeathSnipHealing: 'Death Snip Healing',
  HeavyAttackSTACost: 'Heavy Attack STA Cost',
  MidAirAttackSTACost: 'Mid-air Attack STA Cost',
  SeveredFacetSTACost: 'Severed Facet STA Cost',
  HangingFinalitySTACost: 'Hanging Finality STA Cost',
  EyeOfUnravelingCooldown: 'Eye of Unraveling Cooldown',
  Healing: 'Healing',
  Cooldown: 'Cooldown',
  ResonanceCost: 'Resonance Cost',
  LiberationConcertoRegen: 'Concerto Regen',
  IntroConcertoRegen: 'Concerto Regen',
  BonusDMGMultiplierPerRingOfChainsaw: 'Bonus DMG Multiplier per Ring of Chainsaw',
  SawringEradicationShield: 'Sawring - Eradication Shield',
  SawringEradicationConcertoRegen: 'Sawring - Eradication Concerto Regen',
} as const;

/** Sequences, as a buff's `source`. */
export const Sequence = {
  S1: 'S1 · Wandering Through the Desolate Corridors',
  S2: 'S2 · Into the Web of Endless Bonds',
  S3: 'S3 · Across the Confusion of the Long Night',
  S4: 'S4 · Severing the Endless Cycle of Tragic Fate',
  S5: 'S5 · Thousands of Lights to Guide the Way Home',
  S6: 'S6 · Thus, Hope is Rekindled with the Rising Dawn',
  S6ThusHopeIsRekindled: 'S6 · Thus, Hope is Rekindled',
} as const;

/** Inherent skills, as a buff's `source`. */
export const Inherent = {
  InescapableFate: 'Inherent · Inescapable Fate',
  AllEndsHere: 'Inherent · All Ends Here',
} as const;

/** Forte Circuit and its effects, as a buff's `source`. */
export const Forte = {
  SightOfUnravelingOblivion: 'Forte · Sight of Unraveling - Oblivion',
  ThreadOfBane: 'Forte · Thread of Bane',
  HavocBane: 'Forte · Havoc Bane',
} as const;

/** Resonance Liberation and its effects, as a buff's `source`. */
export const Liberation = {
  MomentOfNihility: 'Liberation · Moment of Nihility',
  WovenMyriadConvergence: 'Liberation · Woven Myriad - Convergence',
} as const;

/** Resonance Skill, as a buff's `source`. */
export const ResonanceSkill = {
  FracturedComposition: 'Skill · Fractured Composition',
} as const;

/** Normal Attack, as a buff's `source`. */
export const BasicAttack = {
  ReignOfSilence: 'Basic Attack · Reign of Silence',
} as const;

/** Intro Skill, as a buff's `source`. */
export const Intro = {
  ReverberanceReturn: 'Intro · Reverberance - Return',
} as const;

/** Outro Skill, as a buff's `source`. */
export const Outro = {
  UnravelingLawZero: 'Outro · Unraveling - Law Zero',
} as const;
