import { modes } from '../define';

/**
 * Suoming's own terms, from the game data (scripts/resonatorEnums.ts). Use these instead of typing names:
 * `source: Sequence.S2`, `mode: ResonanceMode.X`. The damage lines are in skills.ts. A name that changes in a game patch
 * fails the tests (every Row must exist in the data).
 */

/** Every other Skill Detail line (cooldowns, costs, per-stack bonuses): their labels. */
export const Value = {
  PlungingAttackSTACost: 'Plunging Attack STA Cost',
  ResonanceSkillFurledCanopyRiftCleaverCooldown: 'Resonance Skill - Furled Canopy: Rift Cleaver Cooldown',
  ResonanceLiberationUmbralCanopyMiasmaLockCooldown: 'Resonance Liberation - Umbral Canopy: Miasma Lock Cooldown',
  ResonanceCost: 'Resonance Cost',
  ConcertoRegen: 'Concerto Regen',
  IntroSkillFurledCanopyFlashRiftConcertoRegen: 'Intro Skill - Furled Canopy: Flash Rift Concerto Regen',
  IntroSkillUnfurledCanopyThunderRendingConcertoRegen: 'Intro Skill - Unfurled Canopy: Thunder Rending Concerto Regen',
  IntroSkillFurledCanopySealedDelusionUnisonConcertoRegen: 'Intro Skill - Furled Canopy: Sealed Delusion (Unison) Concerto Regen',
  IntroSkillUnfurledCanopyWhirlingThunderUnisonConcertoRegen: 'Intro Skill - Unfurled Canopy: Whirling Thunder (Unison) Concerto Regen',
  BasicAttackUmbralCanopyEngravedHeartConcertoRegen: 'Basic Attack - Umbral Canopy: Engraved Heart Concerto Regen',
} as const;

/** Sequences, as a buff's `source`. */
export const Sequence = {
  S1: 'S1 · Into the Blight Rain',
  S2: 'S2 · Breaking Thunder, Slaying Evil',
  S3: 'S3 · Lone Canopy, Solitary Road',
  S4: 'S4 · Covenant Borne Upon the Heart',
  S5: 'S5 · Seal Deep, Never Forgotten',
  S6: 'S6 · Nine Shadows at Her Side',
} as const;

/** Inherent skills, as a buff's `source`. */
export const Inherent = {
  RainSoakedCovenant: 'Inherent · Rain-Soaked Covenant',
  SunkenSealForgedLock: 'Inherent · Sunken Seal, Forged Lock',
} as const;

/** Forte Circuit and its effects, as a buff's `source`. */
export const Forte = {
  BoundObsessionForgedMind: 'Forte · Bound Obsession, Forged Mind',
  UnisonBoon: 'Forte · Unison Boon',
} as const;

/** Resonance Liberation and its effects, as a buff's `source`. */
export const Liberation = {
  UmbralCanopyMiasmaLock: 'Liberation · Umbral Canopy: Miasma Lock',
} as const;

/** Resonance Skill, as a buff's `source`. */
export const ResonanceSkill = {
  FurledCanopyRiftCleaver: 'Skill · Furled Canopy: Rift Cleaver',
} as const;

/** Normal Attack, as a buff's `source`. */
export const BasicAttack = {
  FurledCanopy: 'Basic Attack · Furled Canopy',
} as const;

/** Intro Skill, as a buff's `source`. */
export const Intro = {
  FurledCanopyFlashRift: 'Intro · Furled Canopy: Flash Rift',
} as const;

/** Outro Skill, as a buff's `source`. */
export const Outro = {
  CanopyRumble: 'Outro · Canopy Rumble',
} as const;

/** Outro set-up: a picker in the Buffs tab (build.conditions['c.suo.seal']). */
export const OutroSetup = modes('c.suo.seal', 'Outro set-up', { AlignedSeals: 'Aligned Seals (buff the next Resonator)', SealMaster: 'Seal Master (Suoming stays on field)' });

/** Situations the rotation machine tracks that change a skill line's numbers (skills.ts `changes` with `when`). */
export const When = {
  SealMaster: 'Seal Master (Rift Cleaver with Unison)',
  Unison: 'holding Unison (after her Liberation)',
} as const;
