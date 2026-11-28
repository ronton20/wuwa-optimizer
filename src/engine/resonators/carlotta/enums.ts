
/**
 * Carlotta's own terms, from the game data (scripts/resonatorEnums.ts). Use these instead of typing names:
 * `source: Sequence.S2`, `mode: ResonanceMode.X`. The damage lines are in skills.ts. A name that changes in a game patch
 * fails the tests (every Row must exist in the data).
 */

/** Every other Skill Detail line (cooldowns, costs, per-stack bonuses): their labels. */
export const Value = {
  HeavyAttackSTACost: 'Heavy Attack STA Cost',
  MidAirAttackSTACost: 'Mid-air Attack STA Cost',
  ContainmentTacticsConcertoRegen: 'Containment Tactics Concerto Regen',
  Cooldown: 'Cooldown',
  SkillConcertoRegen: 'Concerto Regen',
  ChromaticSplendorConcertoRegen: 'Chromatic Splendor Concerto Regen',
  SkillCooldown: 'Skill Cooldown',
  ResonanceCost: 'Resonance Cost',
  LiberationConcertoRegen: 'Concerto Regen',
  DeathKnellConcertoRegen: 'Death Knell Concerto Regen',
  FatalFinaleConcertoRegen: 'Fatal Finale Concerto Regen',
  DeconstructionDuration: 'Deconstruction Duration',
  TwilightTangoDuration: 'Twilight Tango Duration',
  IntroConcertoRegen: 'Concerto Regen',
  TintedCrystalCooldown: 'Tinted Crystal Cooldown',
  ImminentOblivionConcertoRegen: 'Imminent Oblivion Concerto Regen',
  MoldableCrystalDuration: 'Moldable Crystal Duration',
} as const;

/** Sequences, as a buff's `source`. */
export const Sequence = {
  S1: 'S1 · Beauty Blazes Brightest Before It Fades',
  S2: 'S2 · Fallen Petals Give Life to New Blooms',
  S3: 'S3 · Adelante, Cortado, Spinning in Grace',
  S4: "S4 · Yesterday's Raindrops Make Finest Wine",
  S5: 'S5 · Toast to Past, Today, and Every Day to Come',
  S6: 'S6 · As the Curtain Falls, I Remain What I Am',
} as const;

/** Inherent skills, as a buff's `source`. */
export const Inherent = {
  FlawlessPurity: 'Inherent · Flawless Purity',
  ArsGratiaArtis: 'Inherent · Ars Gratia Artis',
} as const;

/** Forte Circuit and its effects, as a buff's `source`. */
export const Forte = {
  LethalRepertoire: 'Forte · Lethal Repertoire',
  FinalBow: 'Forte · Final Bow',
} as const;

/** Resonance Liberation and its effects, as a buff's `source`. */
export const Liberation = {
  EraOfNewWave: 'Liberation · Era of New Wave',
  Deconstruction: 'Liberation · Deconstruction',
} as const;

/** Resonance Skill, as a buff's `source`. */
export const ResonanceSkill = {
  ArtOfViolence: 'Skill · Art of Violence',
} as const;

/** Normal Attack, as a buff's `source`. */
export const BasicAttack = {
  SilentExecution: 'Basic Attack · Silent Execution',
} as const;

/** Intro Skill, as a buff's `source`. */
export const Intro = {
  WintertimeAria: 'Intro · Wintertime Aria',
} as const;

/** Outro Skill, as a buff's `source`. */
export const Outro = {
  ClosingRemark: 'Outro · Closing Remark',
} as const;
