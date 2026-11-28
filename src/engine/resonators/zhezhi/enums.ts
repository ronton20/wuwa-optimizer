
/**
 * Zhezhi's own terms, from the game data (scripts/resonatorEnums.ts). Use these instead of typing names:
 * `source: Sequence.S2`, `mode: ResonanceMode.X`. The damage lines are in skills.ts. A name that changes in a game patch
 * fails the tests (every Row must exist in the data).
 */

/** Every other Skill Detail line (cooldowns, costs, per-stack bonuses): their labels. */
export const Value = {
  HASTACost: 'HA STA Cost',
  MidAirAttackSTACost: 'Mid-air Attack STA Cost',
  SkillCooldown: 'Cooldown',
  PressConcertoRegen: 'Press Concerto Regen',
  HoldConcertoRegen: 'Hold Concerto Regen',
  MidAirPressConcertoRegen: 'Mid-air Press Concerto Regen',
  LiberationCooldown: 'Cooldown',
  ResonanceCost: 'Resonance Cost',
  LiberationConcertoRegen: 'Concerto Regen',
  IntroConcertoRegen: 'Concerto Regen',
  HAConjurationSTACost: 'HA - Conjuration STA Cost',
  StrokeOfGeniusConcertoRegen: 'Stroke of Genius Concerto Regen',
  CreationsZenithConcertoRegen: "Creation's Zenith Concerto Regen",
} as const;

/** Sequences, as a buff's `source`. */
export const Sequence = {
  S1: "S1 · Brushwork's Finish",
  S2: 'S2 · Vivid Strokes',
  S3: "S3 · Reflection's Grace",
  S4: "S4 · Hue's Spectrum",
  S5: "S5 · Composition's Clue",
  S6: 'S6 · Infinite Legacy',
} as const;

/** Inherent skills, as a buff's `source`. */
export const Inherent = {
  CalligraphersTouch: "Inherent · Calligrapher's Touch",
  Flourish: 'Inherent · Flourish',
} as const;

/** Forte Circuit and its effects, as a buff's `source`. */
export const Forte = {
  InkAndWash: 'Forte · Ink and Wash',
  CreationsZenith: "Forte · Creation's Zenith",
} as const;

/** Resonance Liberation and its effects, as a buff's `source`. */
export const Liberation = {
  LivingCanvas: 'Liberation · Living Canvas',
} as const;

/** Resonance Skill, as a buff's `source`. */
export const ResonanceSkill = {
  Manifestation: 'Skill · Manifestation',
} as const;

/** Normal Attack, as a buff's `source`. */
export const BasicAttack = {
  DimmingBrush: 'Basic Attack · Dimming Brush',
} as const;

/** Intro Skill, as a buff's `source`. */
export const Intro = {
  RadiantRuin: 'Intro · Radiant Ruin',
} as const;

/** Outro Skill, as a buff's `source`. */
export const Outro = {
  CarveAndDraw: 'Outro · Carve and Draw',
} as const;
