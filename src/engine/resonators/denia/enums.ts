import { modes } from '../define';

/**
 * Denia's own terms, from the game data (scripts/resonatorEnums.ts). Use these instead of typing names:
 * `source: Sequence.S2`, `mode: ResonanceMode.X`. The damage lines are in skills.ts. A name that changes in a game patch
 * fails the tests (every Row must exist in the data).
 */

/** Every other Skill Detail line (cooldowns, costs, per-stack bonuses): their labels. */
export const Value = {
  HeavyAttackStagecraftFormSTACost: 'Heavy Attack - Stagecraft Form STA Cost',
  MidAirAttackStagecraftFormSTACost: 'Mid-air Attack - Stagecraft Form STA Cost',
  HeavyAttackBreakdownFormSTACost: 'Heavy Attack - Breakdown Form STA Cost',
  MidAirAttackBreakdownFormSTACostPerStage: 'Mid-air Attack - Breakdown Form STA Cost (per stage)',
  MidAirHeavyAttackBreakdownFormSTACost: 'Mid-air Heavy Attack - Breakdown Form STA Cost',
  PhantomBubbleStagecraftFormCooldown: 'Phantom Bubble - Stagecraft Form Cooldown',
  BeckonBreakdownFormCooldown: 'Beckon - Breakdown Form Cooldown',
  BanishBreakdownFormCooldown: 'Banish - Breakdown Form Cooldown',
  FinalActStagecraftFormCooldown: 'Final Act - Stagecraft Form Cooldown',
  FinalActBreakdownFormCooldown: 'Final Act - Breakdown Form Cooldown',
  FinalActStagecraftFormResonanceEnergyCost: 'Final Act - Stagecraft Form Resonance Energy Cost',
  FinalActStagecraftFormConcertoRegen: 'Final Act - Stagecraft Form Concerto Regen',
  FinalActBreakdownFormConcertoRegen: 'Final Act - Breakdown Form Concerto Regen',
  ItsBeenAWhileConcertoRegen: "It's Been A While! Concerto Regen",
  KnockKnockConcertoRegen: 'Knock Knock Concerto Regen',
} as const;

/** Sequences, as a buff's `source`. */
export const Sequence = {
  S1: 'S1 · Silent Glows in a Dimlit Dream',
  S2: 'S2 · Tossed in the Tides of Reality',
  S3: 'S3 · Through Dark and Wind, the Erlking Follows',
  S4: 'S4 · From the Far Beyond, to the Far Beyond',
  S5: 'S5 · If Lies Patch Up a Heart',
  S6: 'S6 · May You Find Your Sun in the Silence',
  S2DegenerateVoidmatter: 'S2 · Degenerate Voidmatter',
} as const;

/** Inherent skills, as a buff's `source`. */
export const Inherent = {
  VestigesOfFalsehood: 'Inherent · Vestiges of Falsehood',
  EtchedColors: 'Inherent · Etched Colors',
} as const;

/** Forte Circuit and its effects, as a buff's `source`. */
export const Forte = {
  Flawless: 'Forte · "Flawless"',
  VoidParticle: 'Forte · Void Particle',
} as const;

/** Resonance Liberation and its effects, as a buff's `source`. */
export const Liberation = {
  FinalAct: 'Liberation · Final Act',
  EntropyShiftBreakdownForm: 'Liberation · Entropy Shift: Breakdown Form',
} as const;

/** Resonance Skill, as a buff's `source`. */
export const ResonanceSkill = {
  BubblesAndBaits: 'Skill · Bubbles and Baits',
  BanishBreakdownForm: 'Skill · Banish - Breakdown Form',
} as const;

/** Normal Attack, as a buff's `source`. */
export const BasicAttack = {
  DreamweaversBanquet: "Basic Attack · Dreamweaver's Banquet",
} as const;

/** Intro Skill, as a buff's `source`. */
export const Intro = {
  FormalGreetings: 'Intro · Formal Greetings',
} as const;

/** Outro Skill, as a buff's `source`. */
export const Outro = {
  UnfinishedLies: 'Outro · Unfinished Lies',
} as const;

/** Resonance Mode: a picker in the Buffs tab (build.conditions['c.den.mode']). */
export const ResonanceMode = modes('c.den.mode', 'Resonance Mode', { FusionBurst: 'Fusion Burst', TuneStrain: 'Tune Strain' });
