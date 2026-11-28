import { modes } from '../define';

/**
 * Lucilla's own terms, from the game data (scripts/resonatorEnums.ts). Use these instead of typing names:
 * `source: Sequence.S2`, `mode: ResonanceMode.X`. The damage lines are in skills.ts. A name that changes in a game patch
 * fails the tests (every Row must exist in the data).
 */

/** Every other Skill Detail line (cooldowns, costs, per-stack bonuses): their labels. */
export const Value = {
  MidAirAttackSTACost: 'Mid-air Attack STA Cost',
  ResonanceSkillCooldown: 'Resonance Skill Cooldown',
  MidAirAttackReminiscenceSTACost: 'Mid-air Attack - Reminiscence STA Cost',
  Cooldown: 'Cooldown',
  ConcertoRegen: 'Concerto Regen',
  ClipItConcertoRegen: 'Clip It Concerto Regen',
  ClipItHardCutConcertoRegen: 'Clip It: Hard Cut Concerto Regen',
} as const;

/** Sequences, as a buff's `source`. */
export const Sequence = {
  S1: 'S1 · Distant Noon',
  S2: 'S2 · Slumbering Moonlight',
  S3: 'S3 · Days Fade Unheard',
  S4: 'S4 · The Past Fades Into Silence',
  S5: 'S5 · Time is Like a Stream',
  S6: 'S6 · Gazing In the Mist of Time',
} as const;

/** Inherent skills, as a buff's `source`. */
export const Inherent = {
  SlowMotion: 'Inherent · Slow Motion',
  Remembrance: 'Inherent · Remembrance',
} as const;

/** Forte Circuit and its effects, as a buff's `source`. */
export const Forte = {
  MemoryPalace: 'Forte · Memory Palace',
  Zoom: 'Forte · Zoom',
} as const;

/** Resonance Liberation and its effects, as a buff's `source`. */
export const Liberation = {
  ClearAsDay: 'Liberation · Clear As Day',
} as const;

/** Resonance Skill, as a buff's `source`. */
export const ResonanceSkill = {
  PhantomFrame: 'Skill · Phantom Frame',
} as const;

/** Normal Attack, as a buff's `source`. */
export const BasicAttack = {
  Snapshot: 'Basic Attack · Snapshot',
} as const;

/** Intro Skill, as a buff's `source`. */
export const Intro = {
  ClipIt: 'Intro · Clip It',
} as const;

/** Outro Skill, as a buff's `source`. */
export const Outro = {
  Montage: 'Outro · Montage',
} as const;

/** Resonance Mode: a picker in the Buffs tab (build.conditions['c.luc.mode']). */
export const ResonanceMode = modes('c.luc.mode', 'Resonance Mode', { GlacioChafe: 'Glacio Chafe', Echo: 'Echo' });
