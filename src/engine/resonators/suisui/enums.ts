
/**
 * Suisui's own terms, from the game data (scripts/resonatorEnums.ts). Use these instead of typing names:
 * `source: Sequence.S2`, `mode: ResonanceMode.X`. The damage lines are in skills.ts. A name that changes in a game patch
 * fails the tests (every Row must exist in the data).
 */

/** Every other Skill Detail line (cooldowns, costs, per-stack bonuses): their labels. */
export const Value = {
  MidAirAttackZephyrStanceSTACost: 'Mid-air Attack - Zephyr Stance STA Cost',
  EnrichmentHealing: 'Enrichment Healing',
  ResonanceSkillZephyrStanceResonanceSkillDrizzleStanceCooldown: 'Resonance Skill - Zephyr Stance/Resonance Skill - Drizzle Stance Cooldown',
  AwakeningSpringCooldown: 'Awakening Spring Cooldown',
  Cooldown: 'Cooldown',
  ResonanceCost: 'Resonance Cost',
  LiberationConcertoRegen: 'Concerto Regen',
  HealingPerPlumeStep: 'Healing per Plume Step',
  IntroConcertoRegen: 'Concerto Regen',
  DodgePartingMistSTACost: 'Dodge - Parting Mist STA Cost',
  HeavyAttackDrizzleStanceSTACost: 'Heavy Attack - Drizzle Stance STA Cost',
  IlluminatingDewSTACost: 'Illuminating Dew STA Cost',
  SwallowsCutSTACost: "Swallow's Cut STA Cost",
} as const;

/** Sequences, as a buff's `source`. */
export const Sequence = {
  S1: 'S1 · Mountains Washed Into Paintings',
  S2: 'S2 · Clouds Pour Like Molten Gold',
  S3: 'S3 · Sparse Curtains Invite Evening Glow',
  S4: 'S4 · Autumn Mountains in Choir Sing',
  S5: 'S5 · I Long To Ride The Eastern Wind',
  S6: 'S6 · Staying True To This Splendid Realm',
} as const;

/** Inherent skills, as a buff's `source`. */
export const Inherent = {
  SkyOverWater: 'Inherent · Sky Over Water',
  GlimmeringGold: 'Inherent · Glimmering Gold',
} as const;

/** Forte Circuit and its effects, as a buff's `source`. */
export const Forte = {
  LambentGold: 'Forte · Lambent Gold',
} as const;

/** Resonance Liberation and its effects, as a buff's `source`. */
export const Liberation = {
  SongOfThoroughfare: 'Liberation · Song of Thoroughfare',
  CeaselessLandscape: 'Liberation · Ceaseless Landscape',
} as const;

/** Resonance Skill, as a buff's `source`. */
export const ResonanceSkill = {
  VernalScreen: 'Skill · Vernal Screen',
} as const;

/** Normal Attack, as a buff's `source`. */
export const BasicAttack = {
  UnraveledSpring: 'Basic Attack · Unraveled Spring',
} as const;

/** Intro Skill, as a buff's `source`. */
export const Intro = {
  TinklingJade: 'Intro · Tinkling Jade',
} as const;

/** Outro Skill, as a buff's `source`. */
export const Outro = {
  RipplingWaters: 'Outro · Rippling Waters',
} as const;

/** Situations the rotation machine tracks that change a skill line's numbers (skills.ts `changes` with `when`). */
export const When = {
  Kingfisher: 'S3: holding Kingfisher (from the Drizzle Stance Skill)',
} as const;
