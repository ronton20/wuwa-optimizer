/**
 * Named constants for every term the engine shares (each Resonator's own terms are in resonators/<name>/enums.ts).
 * Each is a frozen object plus a type of the same name, so `Stat.CritDmg` is exactly the value the data uses
 * ('critDmg') and fits anywhere a StatKey does. (TypeScript's `enum` keyword makes values that don't fit the data's
 * string types, hence objects.)
 */
import type {
  DmgType as DmgTypeName, Element as ElementName, NegativeStatus as NegativeStatusName, SkillKind as SkillKindName, StatKey,
} from '../data/types';
import type { ModKey, SourceGroup } from './types';

/** Stats on the stat sheet (an effect's `mods: [{ key: Stat.CritDmg, value: 40 }]`). Percent stats are in percent. */
export const Stat = {
  Hp: 'hp', Atk: 'atk', Def: 'def',
  HpPct: 'hpPct', AtkPct: 'atkPct', DefPct: 'defPct',
  CritRate: 'critRate', CritDmg: 'critDmg', EnergyRegen: 'energyRegen', Healing: 'healing',
  GlacioDmg: 'dmgGlacio', FusionDmg: 'dmgFusion', ElectroDmg: 'dmgElectro', AeroDmg: 'dmgAero', SpectroDmg: 'dmgSpectro', HavocDmg: 'dmgHavoc', PhysicalDmg: 'dmgPhysical',
  BasicDmg: 'dmgBasic', HeavyDmg: 'dmgHeavy', SkillDmg: 'dmgSkill', LiberationDmg: 'dmgLib', IntroDmg: 'dmgIntro', EchoDmg: 'dmgEcho',
  /** All-Attribute DMG Bonus / "deals X% more DMG" written as a bonus */
  AllDmg: 'dmgAll',
  /** "ignores X% DEF" */
  DefIgnore: 'defIgnore',
  /** Tune Break Boost (points) */
  TuneBreakBoost: 'tuneBreakBoost',
} as const satisfies Record<string, StatKey>;
export type Stat = StatKey;

/** Damage-formula zones an effect can change besides stats. */
export const Mod = {
  /** "DMG Amplified" / "takes X% more DMG" / "DMG Deepen" */
  Amplify: 'amplify',
  /** "DMG Multiplier increased by X%" */
  MultBonus: 'multBonus',
  /** "RES reduced" / "ignores X% RES" */
  ResShred: 'resShred',
} as const satisfies Record<string, ModKey>;
export type Mod = ModKey;

export const Element = {
  Glacio: 'Glacio', Fusion: 'Fusion', Electro: 'Electro', Aero: 'Aero', Spectro: 'Spectro', Havoc: 'Havoc', Physical: 'Physical',
} as const satisfies Record<string, ElementName>;
export type Element = ElementName;

/** Which part of the kit a skill (and its damage rows) belongs to. */
export const SkillKind = {
  Normal: 'Normal', Skill: 'Skill', Liberation: 'Liberation', Inherent: 'Inherent', Intro: 'Intro', Forte: 'Forte', Outro: 'Outro',
  TuneBreak: 'TuneBreak', Echo: 'Echo',
} as const satisfies Record<string, SkillKindName>;
export type SkillKind = SkillKindName;

/** The game's damage type of a hit ("considered Resonance Liberation DMG" changes this, not the skill kind). */
export const DmgType = {
  Basic: 'Basic', Heavy: 'Heavy', Skill: 'Skill', Liberation: 'Liberation', Intro: 'Intro', Outro: 'Outro', Echo: 'Echo',
  /** Tune Rupture DMG: can't crit unless an effect gives it a fixed Crit. Rate / DMG (Aemeath S6) */
  TuneRupture: 'TuneRupture', Other: 'Other',
} as const satisfies Record<string, DmgTypeName>;
export type DmgType = DmgTypeName;

export const NegativeStatus = {
  GlacioChafe: 'Glacio Chafe', GlacioBite: 'Glacio Bite', AeroErosion: 'Aero Erosion', SpectroFrazzle: 'Spectro Frazzle',
  ElectroFlare: 'Electro Flare', FusionBurst: 'Fusion Burst', HavocBane: 'Havoc Bane',
} as const satisfies Record<string, NegativeStatusName>;
export type NegativeStatus = NegativeStatusName;
/** Every Negative Status a buff can name (Glacio Bite counts as Glacio Chafe). */
export const STATUS_NAMES: NegativeStatus[] = Object.values(NegativeStatus).filter((x) => x !== NegativeStatus.GlacioBite);

/**
 * Tune states on the target (the game's Terms 100002-100005). Shifting: some Resonators' hits inflict it. A Tune Break on
 * a target with Shifting replaces it with Interfered: Tune Rupture - Interfered lasts 8s (Rupture responders hit it),
 * Tune Strain - Interfered lasts 30s and stacks (Strain responders deal more DMG per stack and Tune Break Boost).
 */
export const Tune = {
  RuptureShifting: 'Tune Rupture - Shifting', StrainShifting: 'Tune Strain - Shifting',
  RuptureInterfered: 'Tune Rupture - Interfered', StrainInterfered: 'Tune Strain - Interfered',
} as const;
export type Tune = (typeof Tune)[keyof typeof Tune];

/** Where a buff is listed: the Resonator's own kit, a sequence, or what a teammate gives. */
export const Group = {
  Self: 'self', Sequence: 'sequence', Team: 'team', Weapon: 'weapon', Echo: 'echo', Enemy: 'enemy',
} as const satisfies Record<string, SourceGroup>;
export type Group = SourceGroup;

/** Kinds of attack any Resonator has, matched by name in the row label ("Dodge Counter - Breakdown Form DMG"). */
export const Attack = {
  DodgeCounter: 'Dodge Counter', MidAir: 'Mid-air', Plunging: 'Plunging',
} as const;
export type Attack = (typeof Attack)[keyof typeof Attack];

/**
 * Rotation actions: button ids, how long a move takes (timing kind) and what it triggers (game event) share these
 * names. Dodge / Air are timing kinds only; Jump / Stance / Hold are kit buttons.
 */
export const Action = {
  Basic: 'basic', Heavy: 'heavy', Skill: 'skill', Liberation: 'liberation', Echo: 'echo', Intro: 'intro', Outro: 'outro', Forte: 'forte',
  Dodge: 'dodge', Air: 'air', Jump: 'jump',
  /** Tune Break on a target whose Off-Tune Level is full (any Resonator with a Tune Break skill) */
  TuneBreak: 'tuneBreak',
} as const;
export type Action = (typeof Action)[keyof typeof Action];
