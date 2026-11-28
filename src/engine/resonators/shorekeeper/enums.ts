
/**
 * Shorekeeper's own terms, from the game data (scripts/resonatorEnums.ts). Use these instead of typing names:
 * `source: Sequence.S2`, `mode: ResonanceMode.X`. The damage lines are in skills.ts. A name that changes in a game patch
 * fails the tests (every Row must exist in the data).
 */

/** Every other Skill Detail line (cooldowns, costs, per-stack bonuses): their labels. */
export const Value = {
  HeavyAttackSTACost: 'Heavy Attack STA Cost',
  PlungingAttackSTACost: 'Plunging Attack STA Cost',
  SkillHealing: 'Healing',
  SkillCooldown: 'Cooldown',
  SkillConcertoRegen: 'Concerto Regen',
  LiberationHealing: 'Healing',
  StellarealmDuration: 'Stellarealm Duration',
  LiberationCooldown: 'Cooldown',
  ResonanceCost: 'Resonance Cost',
  LiberationConcertoRegen: 'Concerto Regen',
  EnlightenmentHealing: 'Enlightenment Healing',
  DiscernmentHealing: 'Discernment Healing',
  EnlightenmentConcertoRegen: 'Enlightenment Concerto Regen',
  DiscernmentConcertoRegen: 'Discernment Concerto Regen',
  IllationSTACost: 'Illation STA Cost',
  TransmutationSTACost: 'Transmutation STA Cost',
  IllationConcertoRegen: 'Illation Concerto Regen',
  TransmutationConcertoRegen: 'Transmutation Concerto Regen',
} as const;

/** Sequences, as a buff's `source`. */
export const Sequence = {
  S1: 'S1 · Unspoken Conjecture',
  S2: "S2 · Night's Gift and Refusal",
  S3: 'S3 · Infinity Awaits Me',
  S4: 'S4 · Overflowing Quietude',
  S5: 'S5 · Echoes in Silence',
  S6: 'S6 · To the New World',
} as const;

/** Inherent skills, as a buff's `source`. */
export const Inherent = {
  LifeEntwined: 'Inherent · Life Entwined',
  SelfGravitation: 'Inherent · Self Gravitation',
} as const;

/** Forte Circuit and its effects, as a buff's `source`. */
export const Forte = {
  AstralChord: 'Forte · Astral Chord',
} as const;

/** Resonance Liberation and its effects, as a buff's `source`. */
export const Liberation = {
  EndLoop: 'Liberation · End Loop',
  InnerStellarealm: 'Liberation · Inner Stellarealm',
  SupernalStellarealm: 'Liberation · Supernal Stellarealm',
} as const;

/** Resonance Skill, as a buff's `source`. */
export const ResonanceSkill = {
  ChaosTheory: 'Skill · Chaos Theory',
} as const;

/** Normal Attack, as a buff's `source`. */
export const BasicAttack = {
  OriginCalculus: 'Basic Attack · Origin Calculus',
} as const;

/** Intro Skill, as a buff's `source`. */
export const Intro = {
  ProofOfExistence: 'Intro · Proof of Existence',
  Discernment: 'Intro · Discernment',
} as const;

/** Outro Skill, as a buff's `source`. */
export const Outro = {
  BinaryButterfly: 'Outro · Binary Butterfly',
} as const;
