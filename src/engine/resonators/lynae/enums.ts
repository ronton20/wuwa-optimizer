import { modes } from '../define';

/**
 * Lynae's own terms, from the game data (scripts/resonatorEnums.ts). Use these instead of typing names:
 * `source: Sequence.S2`, `mode: ResonanceMode.X`. The damage lines are in skills.ts. A name that changes in a game patch
 * fails the tests (every Row must exist in the data).
 */

/** Every other Skill Detail line (cooldowns, costs, per-stack bonuses): their labels. */
export const Value = {
  MidAirAttackSTACost: 'Mid-air Attack STA Cost',
  KaleidoscopicParadeGroundHeavyAttackSTACostPerStrike: 'Kaleidoscopic Parade - Ground Heavy Attack STA Cost Per Strike',
  KaleidoscopicParadeMidAirHeavyAttackSTACost: 'Kaleidoscopic Parade - Mid-air Heavy Attack STA Cost',
  KaleidoscopicParadeMidAirAttackSTACost: 'Kaleidoscopic Parade - Mid-air Attack STA Cost',
  LynaeStylePalettesCooldown: 'Lynae-Style Palettes Cooldown',
  AdditiveColorCooldown: 'Additive Color Cooldown',
  PrismaticOverblastConcertoRegen: 'Prismatic Overblast Concerto Regen',
  Cooldown: 'Cooldown',
  ResonanceEnergyCost: 'Resonance Energy Cost',
  ConcertoRegen: 'Concerto Regen',
  BasicAttackVisualImpactCooldown: 'Basic Attack - Visual Impact Cooldown',
  RollerSkatingSTACostPerSecAtMaxOverflow: 'Roller Skating STA Cost Per Sec at Max Overflow',
} as const;

/** Sequences, as a buff's `source`. */
export const Sequence = {
  S1: 'S1 · Days to be Painted Like a Canvas',
  S2: "S2 · Into Lights' Vanishing Point",
  S3: 'S3 · For One Brilliant Moment',
  S4: 'S4 · Shadows of a Wind Racer',
  S5: 'S5 · Visions of a Future Unbound',
  S6: 'S6 · Painted in My True Color',
  S3PremixedHue: 'S3 · Premixed Hue',
  S6ColorOfSoul: 'S6 · Color of Soul',
} as const;

/** Inherent skills, as a buff's `source`. */
export const Inherent = {
  ColorsNeverFade: 'Inherent · Colors Never Fade!',
  AdaptiveOpticsEverydayApplications: 'Inherent · "Adaptive Optics: Everyday Applications"',
} as const;

/** Forte Circuit and its effects, as a buff's `source`. */
export const Forte = {
  ChromaticityModeling: 'Forte · Chromaticity Modeling',
} as const;

/** Resonance Liberation and its effects, as a buff's `source`. */
export const Liberation = {
  PrismaticOverblast: 'Liberation · Prismatic Overblast',
} as const;

/** Resonance Skill, as a buff's `source`. */
export const ResonanceSkill = {
  LynaeStylePalettes: 'Skill · Lynae-Style Palettes',
} as const;

/** Normal Attack, as a buff's `source`. */
export const BasicAttack = {
  ChromaDrift: 'Basic Attack · Chroma Drift',
} as const;

/** Intro Skill, as a buff's `source`. */
export const Intro = {
  TimeToShowSomeColors: 'Intro · Time to Show Some Colors!',
} as const;

/** Outro Skill, as a buff's `source`. */
export const Outro = {
  LetsHitTheRoad: "Outro · Let's Hit the Road!",
} as const;

/** Resonance Mode: which Shifting her Photochromic Flux inflicts. */
export const ResonanceMode = modes('c.lyn.mode', 'Resonance Mode', { TuneRupture: 'Tune Rupture', TuneStrain: 'Tune Strain' });
