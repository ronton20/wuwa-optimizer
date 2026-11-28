
/**
 * Lily's own terms, from the game data (scripts/resonatorEnums.ts). Use these instead of typing names:
 * `source: Sequence.S2`, `mode: ResonanceMode.X`. The damage lines are in skills.ts. A name that changes in a game patch
 * fails the tests (every Row must exist in the data).
 */

/** Every other Skill Detail line (cooldowns, costs, per-stack bonuses): their labels. */
export const Value = {
  MidAirAttackSTACost: 'Mid-air Attack STA Cost',
  ResonanceSkillReverieBlendNightmareBlendCooldown: 'Resonance Skill - Reverie Blend/Nightmare Blend Cooldown',
  ResonanceSkillReverieBlendNightmareBlendConcertoRegen: 'Resonance Skill - Reverie Blend/Nightmare Blend Concerto Regen',
  Cooldown: 'Cooldown',
  ResonanceCost: 'Resonance Cost',
  LiberationConcertoRegen: 'Concerto Regen',
  SlumberlandHealing: 'Slumberland Healing',
  IntroConcertoRegen: 'Concerto Regen',
  HeavyAttackWovenFairytaleHealing: 'Heavy Attack - Woven Fairytale Healing',
  HeavyAttackWovenPhantasmHealing: 'Heavy Attack - Woven Phantasm Healing',
  HeavyAttackFairytalesFinalePhantasmsEndConcertoRegen: "Heavy Attack - Fairytale's Finale/Phantasm's End Concerto Regen",
} as const;

/** Sequences, as a buff's `source`. */
export const Sequence = {
  S1: 'S1 · Look, White Flowers from the Ruins of Dreams',
  S2: 'S2 · Listen, a Requiem from the Dream Cradle',
  S3: 'S3 · May Your Soul Wander No More',
  S4: 'S4 · May Your Past Sink into Silence',
  S5: 'S5 · May You Find Peace in Endless Light',
  S6: 'S6 · May My Reverie Never End',
} as const;

/** Inherent skills, as a buff's `source`. */
export const Inherent = {
  WovenScent: 'Inherent · Woven Scent',
  FlowersForYou: 'Inherent · Flowers for You',
} as const;

/** Forte Circuit and its effects, as a buff's `source`. */
export const Forte = {
  DreamlandOfFlowers: 'Forte · Dreamland of Flowers',
  EternalBloomFairytalesFinale: "Forte · Eternal Bloom / Fairytale's Finale",
  SilveredDream: 'Forte · Silvered Dream',
} as const;

/** Resonance Liberation and its effects, as a buff's `source`. */
export const Liberation = {
  IntoTheDreamCradle: 'Liberation · Into the Dream Cradle',
  DreamAroma: 'Liberation · Dream Aroma',
} as const;

/** Resonance Skill, as a buff's `source`. */
export const ResonanceSkill = {
  DreamBlend: 'Skill · Dream Blend',
} as const;

/** Normal Attack, as a buff's `source`. */
export const BasicAttack = {
  MendAndCleanse: 'Basic Attack · Mend and Cleanse',
} as const;

/** Intro Skill, as a buff's `source`. */
export const Intro = {
  BloomingDream: 'Intro · Blooming Dream',
} as const;

/** Outro Skill, as a buff's `source`. */
export const Outro = {
  BloomingFragrance: 'Outro · Blooming Fragrance',
} as const;
