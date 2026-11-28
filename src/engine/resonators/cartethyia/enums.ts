
/**
 * Cartethyia's own terms, from the game data (scripts/resonatorEnums.ts). Use these instead of typing names:
 * `source: Sequence.S2`, `mode: ResonanceMode.X`. The damage lines are in skills.ts. A name that changes in a game patch
 * fails the tests (every Row must exist in the data).
 */

/** Every other Skill Detail line (cooldowns, costs, per-stack bonuses): their labels. */
export const Value = {
  MidAirAttackSTACost: 'Mid-air Attack STA Cost',
  NormalHeavyAttackSTACost: 'Heavy Attack STA Cost',
  ResonanceSkillConcertoRegen: 'Resonance Skill Concerto Regen',
  SkillResonanceSkillCooldown: 'Resonance Skill Cooldown',
  AKnightsHeartfeltPrayersResonanceCost: "A Knight's Heartfelt Prayers Resonance Cost",
  AKnightsHeartfeltPrayersCooldown: "A Knight's Heartfelt Prayers Cooldown",
  BladeOfHowlingSquallCooldown: 'Blade of Howling Squall Cooldown',
  AKnightsHeartfeltPrayersConcertoRegen: "A Knight's Heartfelt Prayers Concerto Regen",
  BladeOfHowlingSquallConcertoRegen: 'Blade of Howling Squall Concerto Regen',
  AvatarCooldown: 'Avatar Cooldown',
  SwordToMarkTidesTraceConcertoRegen: "Sword to Mark Tide's Trace Concerto Regen",
  SwordToCallForFreedomConcertoRegen: 'Sword to Call for Freedom Concerto Regen',
  SwordToAnswerWavesCallConcertoRegen: "Sword to Answer Waves' Call Concerto Regen",
  MayTempestBreakTheTidesConcertoRegen: 'May Tempest Break the Tides Concerto Regen',
  ForteResonanceSkillCooldown: 'Resonance Skill Cooldown',
  ForteHeavyAttackSTACost: 'Heavy Attack STA Cost',
  EnhancedHeavyAttackSTACost: 'Enhanced Heavy Attack STA Cost',
  MidAirAttack1STACost: 'Mid-air Attack 1 STA Cost',
  MidAirAttack2STACost: 'Mid-air Attack 2 STA Cost',
  MidAirAttack3STACost: 'Mid-air Attack 3 STA Cost',
} as const;

/** Sequences, as a buff's `source`. */
export const Sequence = {
  S1: 'S1 · Crown Destined by Fate',
  S2: 'S2 · Blade Broken by Tempest',
  S3: 'S3 · Prisoner Hanged in the Tower',
  S4: 'S4 · Sacrifice Made for Salvation',
  S5: 'S5 · Hope Reshaped in Storms',
  S6: "S6 · Freedom Found in Storm's Wake",
} as const;

/** Inherent skills, as a buff's `source`. */
export const Inherent = {
  AHeartsTruestWishes: "Inherent · A Heart's Truest Wishes",
  WindsIndelibleImprint: "Inherent · Wind's Indelible Imprint",
} as const;

/** Forte Circuit and its effects, as a buff's `source`. */
export const Forte = {
  Tempest: 'Forte · Tempest',
} as const;

/** Resonance Liberation and its effects, as a buff's `source`. */
export const Liberation = {
  AKnightsHeartfeltPrayers: "Liberation · A Knight's Heartfelt Prayers",
  BladeOfHowlingSquall: 'Liberation · Blade of Howling Squall',
} as const;

/** Resonance Skill, as a buff's `source`. */
export const ResonanceSkill = {
  SwordToBearTheirNames: 'Skill · Sword to Bear Their Names',
} as const;

/** Normal Attack, as a buff's `source`. */
export const BasicAttack = {
  SwordToCarveMyForms: 'Basic Attack · Sword to Carve My Forms',
} as const;

/** Intro Skill, as a buff's `source`. */
export const Intro = {
  SwordToMarkTidesTrace: "Intro · Sword to Mark Tide's Trace",
} as const;

/** Outro Skill, as a buff's `source`. */
export const Outro = {
  WindsDivineBlessing: "Outro · Wind's Divine Blessing",
} as const;
