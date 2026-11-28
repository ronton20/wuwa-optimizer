
/**
 * Lupa's own terms, from the game data (scripts/resonatorEnums.ts). Use these instead of typing names:
 * `source: Sequence.S2`, `mode: ResonanceMode.X`. The damage lines are in skills.ts. A name that changes in a game patch
 * fails the tests (every Row must exist in the data).
 */

/** Every other Skill Detail line (cooldowns, costs, per-stack bonuses): their labels. */
export const Value = {
  HeavyAttackSTACost: 'Heavy Attack STA Cost',
  HeavyAttackWolfsGnawingSTACost: "Heavy Attack - Wolf's Gnawing STA Cost",
  HeavyAttackWolfsClawSTACost: "Heavy Attack - Wolf's Claw STA Cost",
  MidAirAttackSTACost: 'Mid-air Attack STA Cost',
  PlungingAttackSTACost: 'Plunging Attack STA Cost',
  MidAirAttackFirestrikeSTACost: 'Mid-air Attack - Firestrike STA Cost',
  SkillCooldown: 'Cooldown',
  BurningMatchpointDuration: 'Burning Matchpoint Duration',
  LiberationCooldown: 'Cooldown',
  ResonanceCost: 'Resonance Cost',
  LiberationConcertoRegen: 'Concerto Regen',
  IntroConcertoRegen: 'Concerto Regen',
  NowhereToRunConcertoRegen: 'Nowhere to Run! Concerto Regen',
} as const;

/** Sequences, as a buff's `source`. */
export const Sequence = {
  S1: 'S1 · Behold the Nameless One',
  S2: 'S2 · Every Ground, Her Hunting Field',
  S3: 'S3 · Wolflame Howls in Her Wake',
  S4: 'S4 · High and Aflame Is Her Banner',
  S5: 'S5 · Embrace the Thunderous Triumph',
  S6: 'S6 · To the Brightest Flaming Star',
  S3PackHunt: 'S3 · Pack Hunt',
  S3Glory: 'S3 · Glory',
} as const;

/** Inherent skills, as a buff's `source`. */
export const Inherent = {
  RememberMyName: 'Inherent · Remember My Name',
  ApplauseOfVictory: 'Inherent · Applause of Victory',
  ApplauseOfVictoryGlory: 'Inherent · Applause of Victory (Glory)',
} as const;

/** Forte Circuit and its effects, as a buff's `source`. */
export const Forte = {
  IgnisLupa: 'Forte · Ignis Lupa',
  WildfireBanner: 'Forte · Wildfire Banner',
} as const;

/** Resonance Liberation and its effects, as a buff's `source`. */
export const Liberation = {
  FireKissedGlory: 'Liberation · Fire-Kissed Glory',
  PackHunt: 'Liberation · Pack Hunt',
} as const;

/** Resonance Skill, as a buff's `source`. */
export const ResonanceSkill = {
  ShewolfsHunt: "Skill · Shewolf's Hunt",
} as const;

/** Normal Attack, as a buff's `source`. */
export const BasicAttack = {
  FlamingStar: 'Basic Attack · Flaming Star',
} as const;

/** Intro Skill, as a buff's `source`. */
export const Intro = {
  TryFocusingEh: 'Intro · Try Focusing, Eh?',
} as const;

/** Outro Skill, as a buff's `source`. */
export const Outro = {
  StandByMeWarrior: 'Outro · Stand by Me, Warrior',
} as const;
