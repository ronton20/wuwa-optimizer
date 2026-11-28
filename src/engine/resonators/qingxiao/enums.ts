
/**
 * Qingxiao's own terms, from the game data (scripts/resonatorEnums.ts). Use these instead of typing names:
 * `source: Sequence.S2`, `mode: ResonanceMode.X`. The damage lines are in skills.ts. A name that changes in a game patch
 * fails the tests (every Row must exist in the data).
 */

/** Every other Skill Detail line (cooldowns, costs, per-stack bonuses): their labels. */
export const Value = {
  HeavyAttackStringbladeSTACost: 'Heavy Attack - Stringblade STA Cost',
  PlungingAttackSTACost: 'Plunging Attack STA Cost',
  SwordGlideSTACost: 'Sword Glide STA Cost',
  SeveringNoteJudgementCooldown: 'Severing Note: Judgement Cooldown',
  Cooldown: 'Cooldown',
  ResonanceCost: 'Resonance Cost',
  LiberationConcertoRegen: 'Concerto Regen',
  IntroConcertoRegen: 'Concerto Regen',
  SwordStepCooldown: 'Sword Step Cooldown',
  HeavensReckoningEphemeralTranscendenceConcertoRegen: "Heaven's Reckoning: Ephemeral Transcendence Concerto Regen",
} as const;

/** Sequences, as a buff's `source`. */
export const Sequence = {
  S1: 'S1 · Like Clouds That Meet and Drift Apart',
  S2: 'S2 · Like Petals That Fall Without a Sound',
  S3: 'S3 · Dreams Fade, Sword Abides',
  S4: 'S4 · Wherever the Road Leads, Side by Side',
  S5: 'S5 · Cold Steel That Longs to Warm the Snow',
  S6: 'S6 · Cleanse This Tarnished Age, Till All Runs Clear',
  S3WorldInChorus: 'S3 · World in Chorus',
  S6CleanseThisTarnishedAge: 'S6 · Cleanse This Tarnished Age',
} as const;

/** Inherent skills, as a buff's `source`. */
export const Inherent = {
  SeaOfThoughtWorldOfDust: 'Inherent · Sea of Thought, World of Dust',
  ToKnowToBanish: 'Inherent · To Know, To Banish',
} as const;

/** Forte Circuit and its effects, as a buff's `source`. */
export const Forte = {
  FormlessHeartSword: 'Forte · Formless Heart Sword',
  EphemeralTranscendence: 'Forte · Ephemeral Transcendence',
  HeavensClarity: 'Forte · Heaven’s Clarity',
} as const;

/** Resonance Liberation and its effects, as a buff's `source`. */
export const Liberation = {
  BillowsBeneathHeaven: 'Liberation · Billows Beneath Heaven',
} as const;

/** Resonance Skill, as a buff's `source`. */
export const ResonanceSkill = {
  SeveringNote: 'Skill · Severing Note',
} as const;

/** Normal Attack, as a buff's `source`. */
export const BasicAttack = {
  StringsToSteel: 'Basic Attack · Strings to Steel',
} as const;

/** Intro Skill, as a buff's `source`. */
export const Intro = {
  TonalityShift: 'Intro · Tonality Shift',
} as const;

/** Outro Skill, as a buff's `source`. */
export const Outro = {
  LingeringSong: 'Outro · Lingering Song',
} as const;

/** Situations the rotation machine tracks that change a skill line's numbers (skills.ts `changes` with `when`). */
export const When = {
  ResonantChime: 'Resonant Chime (from her Intro), on her next Severing Note: Judgement',
} as const;
