
/**
 * Phoebe's own terms, from the game data (scripts/resonatorEnums.ts). Use these instead of typing names:
 * `source: Sequence.S2`, `mode: ResonanceMode.X`. The damage lines are in skills.ts. A name that changes in a game patch
 * fails the tests (every Row must exist in the data).
 */

/** Every other Skill Detail line (cooldowns, costs, per-stack bonuses): their labels. */
export const Value = {
  HeavyAttackSTACost: 'Heavy Attack STA Cost',
  MidAirAttackSTACost: 'Mid-air Attack STA Cost',
  MidAirHeavyAttackSTACost: 'Mid-Air Heavy Attack STA Cost',
  SkillCooldown: 'Cooldown',
  LiberationCooldown: 'Cooldown',
  ResonanceCost: 'Resonance Cost',
  LiberationConcertoRegen: 'Concerto Regen',
  IntroConcertoRegen: 'Concerto Regen',
  HeavyAttackStarflashSTACost: 'Heavy Attack: Starflash STA Cost',
  AbsolutionLitanyConcertoRegen: 'Absolution Litany Concerto Regen',
  UtterConfessionConcertoRegen: 'Utter Confession Concerto Regen',
} as const;

/** Sequences, as a buff's `source`. */
export const Sequence = {
  S1: 'S1 · Warm Light and Bedside Wishes',
  S2: 'S2 · A Boat Adrift in Tears',
  S3: 'S3 · Daisy Wreaths and Dreams',
  S4: 'S4 · Ringing Bells on Wings Aloft',
  S5: 'S5 · Prayer to the Distant Light',
  S6: 'S6 · Whispering Chirps in Silence',
} as const;

/** Inherent skills, as a buff's `source`. */
export const Inherent = {
  Presence: 'Inherent · Presence',
  Revelation: 'Inherent · Revelation',
} as const;

/** Forte Circuit and its effects, as a buff's `source`. */
export const Forte = {
  RadiantInvocation: 'Forte · Radiant Invocation',
} as const;

/** Resonance Liberation and its effects, as a buff's `source`. */
export const Liberation = {
  DawnOfEnlightenment: 'Liberation · Dawn of Enlightenment',
} as const;

/** Resonance Skill, as a buff's `source`. */
export const ResonanceSkill = {
  ToWhereLightShines: 'Skill · To Where Light Shines',
} as const;

/** Normal Attack, as a buff's `source`. */
export const BasicAttack = {
  OComeDivineLight: 'Basic Attack · O Come Divine Light',
} as const;

/** Intro Skill, as a buff's `source`. */
export const Intro = {
  GoldenGrace: 'Intro · Golden Grace',
} as const;

/** Outro Skill, as a buff's `source`. */
export const Outro = {
  AttentiveHeart: 'Outro · Attentive Heart',
} as const;
