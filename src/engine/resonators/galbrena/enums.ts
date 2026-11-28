
/**
 * Galbrena's own terms, from the game data (scripts/resonatorEnums.ts). Use these instead of typing names:
 * `source: Sequence.S2`, `mode: ResonanceMode.X`. The damage lines are in skills.ts. A name that changes in a game patch
 * fails the tests (every Row must exist in the data).
 */

/** Every other Skill Detail line (cooldowns, costs, per-stack bonuses): their labels. */
export const Value = {
  MidAirAttackAshfallBarrageSustainedFireSTACostPerSec: 'Mid-air Attack - Ashfall Barrage Sustained Fire STA Cost (Per Sec)',
  MidAirAttackAshfallBarrageSTACost: 'Mid-air Attack - Ashfall Barrage STA Cost',
  HeavyAttackVolleyOfDeathStage1STACost: 'Heavy Attack - Volley of Death Stage 1 STA Cost',
  HeavyAttackVolleyOfDeathStage2STACost: 'Heavy Attack - Volley of Death Stage 2 STA Cost',
  HeavyAttackVolleyOfDeathStage3STACost: 'Heavy Attack - Volley of Death Stage 3 STA Cost',
  ResonanceSkillAscentOfMaliceConcertoRegen: 'Resonance Skill - Ascent of Malice Concerto Regen',
  ResonanceSkillEncroachCooldown: 'Resonance Skill - Encroach Cooldown',
  ResonanceSkillAscentOfMaliceCooldown: 'Resonance Skill - Ascent of Malice Cooldown',
  ResonanceLiberationHellfireAbsolutionResonanceCost: 'Resonance Liberation - Hellfire Absolution Resonance Cost',
  ResonanceLiberationHellfireAbsolutionConcertoRegen: 'Resonance Liberation - Hellfire Absolution Concerto Regen',
  ResonanceLiberationHellfireAbsolutionCooldown: 'Resonance Liberation - Hellfire Absolution Cooldown',
  IntroSkillHellflareOverloadConcertoRegen: 'Intro Skill - Hellflare Overload Concerto Regen',
  Hellstride: 'Hellstride DMG',
  HeavyAttackFlamewingVerdictStage1STACost: 'Heavy Attack - Flamewing Verdict Stage 1 STA Cost',
  HeavyAttackFlamewingVerdictStage2STACost: 'Heavy Attack - Flamewing Verdict Stage 2 STA Cost',
  HeavyAttackFlamewingVerdictStage3STACost: 'Heavy Attack - Flamewing Verdict Stage 3 STA Cost',
  HellstrideSTACost: 'Hellstride STA Cost',
  MidAirAttackHellsentBarrageSustainedFireSTACostPerSec: 'Mid-air Attack - Hellsent Barrage Sustained Fire STA Cost (Per Sec)',
  MidAirAttackHellsentBarrageSTACost: 'Mid-air Attack - Hellsent Barrage STA Cost',
  ResonanceSkillRavageCooldown: 'Resonance Skill - Ravage Cooldown',
} as const;

/** Sequences, as a buff's `source`. */
export const Sequence = {
  S1: 'S1 · Heart of Defiance Ever Ablaze',
  S2: 'S2 · Hellbound Dive of Fire and Abyss',
  S3: 'S3 · Hunter’s Blood Oath Rekindled',
  S4: 'S4 · Carry Forth This Fading Spark',
  S5: 'S5 · Though Light Fades, Torment Consumes',
  S6: 'S6 · I Remain Who I am, Eternal My Flame',
} as const;

/** Inherent skills, as a buff's `source`. */
export const Inherent = {
  OathboundHunt: 'Inherent · Oathbound Hunt',
  SinFeaster: 'Inherent · Sin Feaster',
} as const;

/** Forte Circuit and its effects, as a buff's `source`. */
export const Forte = {
  BeyondThreshold: 'Forte · Beyond Threshold',
  BurningDrive: 'Forte · Burning Drive',
  DemonHypostasis: 'Forte · Demon Hypostasis',
} as const;

/** Resonance Liberation and its effects, as a buff's `source`. */
export const Liberation = {
  HellfireAbsolution: 'Liberation · Hellfire Absolution',
} as const;

/** Resonance Skill, as a buff's `source`. */
export const ResonanceSkill = {
  EdgeTranscended: 'Skill · Edge Transcended',
} as const;

/** Normal Attack, as a buff's `source`. */
export const BasicAttack = {
  SlayersTrigger: "Basic Attack · Slayer's Trigger",
} as const;

/** Intro Skill, as a buff's `source`. */
export const Intro = {
  HellflareOverload: 'Intro · Hellflare Overload',
} as const;

/** Outro Skill, as a buff's `source`. */
export const Outro = {
  AshenPursuit: 'Outro · Ashen Pursuit',
} as const;
