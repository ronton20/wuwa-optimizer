
/**
 * Luuk Herssen's own terms, from the game data (scripts/resonatorEnums.ts). Use these instead of typing names:
 * `source: Sequence.S2`, `mode: ResonanceMode.X`. The damage lines are in skills.ts. A name that changes in a game patch
 * fails the tests (every Row must exist in the data).
 */

/** Every other Skill Detail line (cooldowns, costs, per-stack bonuses): their labels. */
export const Value = {
  HeavyAttackSTACost: 'Heavy Attack STA Cost',
  MidAirAttackStage4STACost: 'Mid-air Attack Stage 4 STA Cost',
  GoldenRefluxCooldown: 'Golden Reflux Cooldown',
  ResonanceEnergyCost: 'Resonance Energy Cost',
  LiberationConcertoRegen: 'Concerto Regen',
  Cooldown: 'Cooldown',
  IntroConcertoRegen: 'Concerto Regen',
  GavelOfEarthshakerConcertoRegen: 'Gavel of Earthshaker Concerto Regen',
  IchorBladeDMGPer015s: 'Ichor Blade DMG (per 0.15s)',
  IchorBladeDuration: 'Ichor Blade Duration',
  MidAirSuspensionSTACostPerSecond: 'Mid-air Suspension STA Cost (per second)',
} as const;

/** Sequences, as a buff's `source`. */
export const Sequence = {
  S1: 'S1 · Gold Kindled in Ash',
  S2: 'S2 · Avalanche Roaring in Eyes',
  S3: 'S3 · Spine Tempered by Golden Rain',
  S4: 'S4 · Pulse Thrumming Under Rime',
  S5: 'S5 · Through the Stillness of Snowstorm',
  S6: 'S6 · Dawn Unfurling over Frostlands',
  S2UncausedDiagnosis: 'S2 · Uncaused Diagnosis',
} as const;

/** Inherent skills, as a buff's `source`. */
export const Inherent = {
  PulsesUnderTheSnow: 'Inherent · Pulses Under the Snow',
  UncausedDiagnosis: 'Inherent · Uncaused Diagnosis',
} as const;

/** Forte Circuit and its effects, as a buff's `source`. */
export const Forte = {
  SparkFromTheFrost: 'Forte · Spark from the Frost',
  AureateJudge: 'Forte · Aureate Judge',
} as const;

/** Resonance Liberation and its effects, as a buff's `source`. */
export const Liberation = {
  RewrittenInWintersMargins: "Liberation · Rewritten in Winter's Margins",
} as const;

/** Resonance Skill, as a buff's `source`. */
export const ResonanceSkill = {
  ReunionOfAllTheFallen: 'Skill · Reunion of All the Fallen',
  EndnotesOnTheEndgame: 'Skill · Endnotes on the Endgame',
} as const;

/** Normal Attack, as a buff's `source`. */
export const BasicAttack = {
  SuchIsLight: 'Basic Attack · Such is Light',
} as const;

/** Intro Skill, as a buff's `source`. */
export const Intro = {
  BeforeInjectionOfDawn: 'Intro · Before Injection of Dawn',
} as const;

/** Outro Skill, as a buff's `source`. */
export const Outro = {
  BowToTheLastLight: 'Outro · Bow to the Last Light',
} as const;
