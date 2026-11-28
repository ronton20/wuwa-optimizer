
/**
 * Ciaccona's own terms, from the game data (scripts/resonatorEnums.ts). Use these instead of typing names:
 * `source: Sequence.S2`, `mode: ResonanceMode.X`. The damage lines are in skills.ts. A name that changes in a game patch
 * fails the tests (every Row must exist in the data).
 */

/** Every other Skill Detail line (cooldowns, costs, per-stack bonuses): their labels. */
export const Value = {
  HeavyAttackSTACost: 'Heavy Attack STA Cost',
  MidAirAttackStage1STACost: 'Mid-air Attack Stage 1 STA Cost',
  MidAirAttackStage2STACost: 'Mid-air Attack Stage 2 STA Cost',
  SkillCooldown: 'Cooldown',
  SkillConcertoRegen: 'Concerto Regen',
  LiberationCooldown: 'Cooldown',
  ResonanceCost: 'Resonance Cost',
  LiberationConcertoRegen: 'Concerto Regen',
  SuccessfulInteractionConcertoRegen: 'Successful Interaction Concerto Regen',
  IntroConcertoRegen: 'Concerto Regen',
  ForteConcertoRegen: 'Concerto Regen',
} as const;

/** Sequences, as a buff's `source`. */
export const Sequence = {
  S1: 'S1 · Where Wind Sings',
  S2: 'S2 · Song of the Four Seasons',
  S3: 'S3 · Starlit Improv',
  S4: 'S4 · Toccata and Fugue',
  S5: 'S5 · Eternal Idyll to Lasting Summer',
  S6: 'S6 · Unending Cadence',
} as const;

/** Inherent skills, as a buff's `source`. */
export const Inherent = {
  InterludeTune: 'Inherent · Interlude Tune',
  WindsOfRinascita: 'Inherent · Winds of Rinascita',
} as const;

/** Forte Circuit and its effects, as a buff's `source`. */
export const Forte = {
  SymphonyOfWindAndVerse: 'Forte · Symphony of Wind and Verse',
} as const;

/** Resonance Liberation and its effects, as a buff's `source`. */
export const Liberation = {
  SingersTripleCadenza: "Liberation · Singer's Triple Cadenza",
} as const;

/** Resonance Skill, as a buff's `source`. */
export const ResonanceSkill = {
  HarmonicAllegro: 'Skill · Harmonic Allegro',
} as const;

/** Normal Attack, as a buff's `source`. */
export const BasicAttack = {
  QuadrupleTimeSteps: 'Basic Attack · Quadruple Time Steps',
  SoloConcert: 'Basic Attack · Solo Concert',
} as const;

/** Intro Skill, as a buff's `source`. */
export const Intro = {
  RoamingWithTheWind: 'Intro · Roaming with the Wind',
} as const;

/** Outro Skill, as a buff's `source`. */
export const Outro = {
  WindcallingTune: 'Outro · Windcalling Tune',
} as const;
