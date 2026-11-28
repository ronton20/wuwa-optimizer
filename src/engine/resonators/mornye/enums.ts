
/**
 * Mornye's own terms, from the game data (scripts/resonatorEnums.ts). Use these instead of typing names:
 * `source: Sequence.S2`, `mode: ResonanceMode.X`. The damage lines are in skills.ts. A name that changes in a game patch
 * fails the tests (every Row must exist in the data).
 */

/** Every other Skill Detail line (cooldowns, costs, per-stack bonuses): their labels. */
export const Value = {
  HeavyAttackSTACost: 'Heavy Attack STA Cost',
  MidAirAttackSTACost: 'Mid-air Attack STA Cost',
  DistributedArrayHealing: 'Distributed Array Healing',
  ExpectationErrorHealing: 'Expectation Error Healing',
  ExpectationErrorCooldown: 'Expectation Error Cooldown',
  DistributedArrayCooldown: 'Distributed Array Cooldown',
  DistributedArrayConcertoRegen: 'Distributed Array Concerto Regen',
  Cooldown: 'Cooldown',
  ResonanceEnergyCost: 'Resonance Energy Cost',
  LiberationConcertoRegen: 'Concerto Regen',
  IntroConcertoRegen: 'Concerto Regen',
  SyntonyFieldHealing: 'Syntony Field Healing',
  WideFieldObservationModeSTACostPerSec: 'Wide Field Observation Mode STA Cost Per Sec',
} as const;

/** Sequences, as a buff's `source`. */
export const Sequence = {
  S1: 'S1 · The Silent Observer',
  S2: 'S2 · Morning Star of Entropy',
  S3: 'S3 · Blueprint of Recursion',
  S4: 'S4 · Latent Variables of the Cosmos',
  S5: 'S5 · Time Dilation Effect',
  S6: 'S6 · To the Far Shores of the Stars',
} as const;

/** Inherent skills, as a buff's `source`. */
export const Inherent = {
  Blueprint: 'Inherent · Blueprint',
  Boundedness: 'Inherent · Boundedness',
} as const;

/** Forte Circuit and its effects, as a buff's `source`. */
export const Forte = {
  MassEnergyEquivalence: 'Forte · Mass-Energy Equivalence',
} as const;

/** Resonance Liberation and its effects, as a buff's `source`. */
export const Liberation = {
  CriticalProtocol: 'Liberation · Critical Protocol',
  HighSyntonyField: 'Liberation · High Syntony Field',
} as const;

/** Resonance Skill, as a buff's `source`. */
export const ResonanceSkill = {
  Resolution: 'Skill · Resolution',
} as const;

/** Normal Attack, as a buff's `source`. */
export const BasicAttack = {
  GroundStateCalibration: 'Basic Attack · Ground State Calibration',
} as const;

/** Intro Skill, as a buff's `source`. */
export const Intro = {
  Convergence: 'Intro · Convergence',
} as const;

/** Outro Skill, as a buff's `source`. */
export const Outro = {
  Recursion: 'Outro · Recursion',
} as const;

/** Situations the rotation machine tracks that change a skill line's numbers (skills.ts `changes` with `when`). */
export const When = {
  FirstStage3InMode: 'the first Wide Field Observation Mode Basic Stage 3 in this mode',
} as const;
