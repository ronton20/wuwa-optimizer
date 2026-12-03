import type { DmgType, Element, NegativeStatus, SkillKind, StatKey } from '../data/types';
import type { Attack } from './enums';
import type { Trigger } from './rotation/timing';

// ---------------------------------------------------------------- build (what the user sets)

export interface EchoPiece {
  echoId: number;
  /** sonata set this copy belongs to (echoes can drop in several sets) */
  setId: number;
  main: { stat: StatKey; value: number };
  subs: { stat: StatKey; value: number }[];
}

/** A teammate: only what reaches the on-field Resonator matters. */
export interface Teammate {
  characterId: number;
  sequence: number;
  weapon?: { id: number; rank: number };
  /** main echo name (team-buff echoes only) */
  mainEcho?: string;
  /** 5-piece set name (team-buff sets only) */
  set?: string;
  /** anything else the teammate gives, typed by the user */
  custom: { key: ModKey; value: number; label: string }[];
  /** use my own build of this Resonator (sequence, weapon, main echo, set come from it) */
  linked?: boolean;
  /** that build, attached when read (never stored, see buildStore.linkTeam) */
  build?: Build;
}

export interface Build {
  characterId: number;
  sequence: number; // 0..6
  skillLevels: Partial<Record<SkillKind, number>>; // default 10
  weapon: { id: number; rank: number }; // rank 1..5
  /** index 0 is the main echo; empty slots are null */
  echoes: (EchoPiece | null)[];
  /** effect id -> toggle (boolean) or stack count (number). Missing = the effect's default. */
  conditions: Record<string, boolean | number>;
  /** skill-tree nodes switched off: inherents (tree index 4, 5) and stat nodes (9-16); missing = all unlocked */
  nodesOff?: number[];
  /** up to 2 teammates */
  team?: (Teammate | null)[];
  /** missing = Tower of Adversity default */
  enemy?: Enemy;
  /** effects the build's team adds (custom buffs); attached by teamBuild, never stored */
  extra?: Effect[];
}

export interface Enemy {
  level: number;
  /** resistance per element in percent, e.g. 10 = 10% */
  res: Record<Element, number>;
}

// ---------------------------------------------------------------- effects (buff definitions)

/** What an effect can change. Stat keys go into the stat sheet; the rest are damage-formula zones. */
export type ModKey = StatKey | 'amplify' | 'multBonus' | 'resShred';

export interface Mod {
  key: ModKey;
  /** value for 1 stack / when active */
  value: number;
  /** value at 0..N stacks, overrides `value` for stack conditions with non-linear scaling */
  byStacks?: number[];
  /**
   * Value worked out per hit from the final stat sheet: (stat − over) × per, capped at max.
   * Only for hit-specific effects (with appliesTo); e.g. Lily: 0.5% Crit. Rate per 1% Energy Regen over 100%.
   */
  fromStat?: { stat: StatKey; over: number; per: number; max: number };
}

/** One damage row of a skill: its skill kind and exact Skill Detail label ("Foreclaiming: Inward Vision DMG"). */
export interface RowId { kind: SkillKind; label: string }

/** Which hits a mod is limited to. All given fields must match. */
export interface HitFilter {
  element?: Element;
  dmgTypes?: DmgType[];
  skillKinds?: SkillKind[];
  /** rows whose label names this kind of attack (any Resonator: a weapon's "Dodge Counter DMG") */
  attacks?: Attack[];
  /** exactly these damage rows (each Resonator's `Row` constants in resonators/<name>/enums.ts) */
  rows?: RowId[];
  /** plain-words name of what `rows` covers, shown in the Buffs tab (default: the rows' names) */
  label?: string;
  /** Negative Status damage ("Glacio Chafe DMG is Amplified"); such an effect reaches only that status's hits */
  statuses?: NegativeStatus[];
}

export type SourceGroup = 'weapon' | 'echo' | 'sequence' | 'self' | 'team' | 'enemy';

export interface Effect {
  id: string;
  group: SourceGroup;
  /** short UI label, e.g. "Frostburn R5" or "S3 · No Self, No Bound" */
  source: string;
  /** one line describing what it does */
  text: string;
  mods: Mod[];
  /** no condition = always on (and shown on the in-game stat screen if it has no hit filter) */
  condition?: ({ kind: 'toggle'; label: string; default: boolean } | { kind: 'stacks'; label: string; max: number; /** 'max' = follow the current stack limit */ default: number | 'max' }) & {
    /** effects with the same key share one toggle / stack count (default: the effect id) */
    key?: string;
  };
  appliesTo?: HitFilter;
  /**
   * A stack buff the rotation counts itself: each `on` event of the owner adds `gain` stacks (default 1), at most once
   * every `cooldown` s; they last `seconds` after the last gain (`each`: every stack runs out on its own). From the text.
   */
  stackOn?: { on: Trigger[]; seconds: number; cooldown?: number; each?: true; gain?: number };
  /**
   * A toggle the rotation times from named events, when its label can't say them: `on` events of the owner (anyone's
   * with `anyone`) start it for `seconds` (Lynae's Visual Impact: 'kit:Visual Impact', 30s). From the text.
   */
  timed?: { on: Trigger[]; seconds: number; anyone?: true };
  /**
   * While active, raises the stack limit of another condition (by its key).
   * `by`: adds stacks; `to`: sets a new limit. Raises sharing an `exclusive` group don't stack — the biggest wins.
   */
  raisesMax?: { key: string; by?: number; to?: number; exclusive?: string };
  /**
   * Only counts while the Resonator is in this mode (e.g. Hsin's Resonance Mode - Unison / Electro Flare).
   * Effects sharing `key` share one picker; the chosen option index is stored in build.conditions[key].
   */
  mode?: { key: string; label: string; options: string[]; is: number };
}

/** A resolved effect with its current activation level (0 = off). */
export interface ActiveEffect { effect: Effect; level: number }
