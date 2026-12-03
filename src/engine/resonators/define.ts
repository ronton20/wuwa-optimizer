/**
 * Helpers for writing a Resonator's files: damage rows, buff conditions, Resonance Modes, Negative Status rows,
 * resources, skill lines (their changes and upgrades).
 *
 *   condition: toggle('After Resonance Skill')                    a toggle, on by default
 *   condition: toggle('Needs a teammate', { on: false })          … off by default
 *   condition: stacks('Aero Erosion stacks', 6)                   0..6 stacks, starts at the limit
 *   condition: stacks('Dark Cores consumed', 3, { start: 2 })     … starts at 2
 *   { key: 'c.carte.imprint' } on either: share one toggle / stack count with that effect id
 */
import type { NegativeStatus, Tune } from '../enums';
import type { Effect, RowId } from '../types';

/** A damage row: skill kind + its exact Skill Detail label. Each Resonator's enums.ts lists theirs as `Row`. */
export const row = (kind: RowId['kind'], label: string): RowId => ({ kind, label });

type Condition = NonNullable<Effect['condition']>;

export function toggle(label: string, opts: { on?: boolean; key?: string } = {}): Condition {
  return { kind: 'toggle', label, default: opts.on ?? true, ...(opts.key ? { key: opts.key } : {}) };
}

export function stacks(label: string, max: number, opts: { start?: number | 'max'; key?: string } = {}): Condition {
  return { kind: 'stacks', label, max, default: opts.start ?? 'max', ...(opts.key ? { key: opts.key } : {}) };
}

/** One option of a Resonance Mode (what an effect's `mode` takes). */
export interface ModeOption { key: string; label: string; options: string[]; is: number }

/**
 * A Resonance Mode (or any one-of-several kit choice): a picker in the Buffs tab, stored in build.conditions[key]
 * (0 = first option). Machines read keys ending in ".mode".
 *   export const ResonanceMode = modes('c.hsin.mode', 'Resonance Mode', { ElectroFlare: 'Electro Flare', Unison: 'Unison' });
 *   mode: ResonanceMode.Unison            (an effect only in that mode)
 *   modes[ResonanceMode.key] === 1        (in a machine)
 */
export function modes<K extends string>(key: string, label: string, options: Record<K, string>): { key: string; label: string } & Record<K, ModeOption> {
  const names = Object.values(options) as string[];
  const out: Record<string, unknown> = { key, label };
  (Object.keys(options) as K[]).forEach((k, is) => { out[k] = { key, label, options: names, is }; });
  return out as { key: string; label: string } & Record<K, ModeOption>;
}

/** Negative Status stacks some damage rows inflict (the card's `statusRows`). */
export interface StatusRow {
  rows: RowId[];
  status: NegativeStatus;
  stacks: number;
  /** from this sequence on it inflicts this many instead: [sequence, stacks] */
  fromSeq?: [number, number];
  /** only in this Resonance Mode */
  mode?: { key: string; is: number };
}

export const inflict = (rows: RowId[], status: NegativeStatus, stacks: number, extra: Pick<StatusRow, 'fromSeq' | 'mode'> = {}): StatusRow =>
  ({ rows, status, stacks, ...extra });

/** A Tune Shifting state a line inflicts, in a Resonance Mode or always. */
export interface Shift { state: typeof Tune.RuptureShifting | typeof Tune.StrainShifting; mode?: { key: string; is: number } }

/**
 * How a Resonator takes part in Tune Break (their TuneBreak skill text): the line they answer Tune Rupture - Interfered
 * with (once every 8s per target), and whether they respond to Tune Strain - Interfered (each such Resonator in the team
 * raises its stack limit by 1). `mode`: only in that Resonance Mode.
 */
export interface TuneKit {
  rupture?: { line: SkillLine; mode?: { key: string; is: number } };
  strain?: { mode?: { key: string; is: number } };
}

/**
 * Responding to Tune Strain - Interfered (every Strain responder's TuneBreak text): "For each stack of Tune Strain -
 * Interfered on the target, each point of <their> Tune Break Boost increases <their> total DMG against the target by
 * 0.12%". `per`: Qingxiao S6 makes it 20% stronger. The rotation counts the stacks on the target.
 */
export const strainResponse = (id: string, source: string, extra: { per?: number; seq?: number; mode?: ModeOption } = {}) => ({
  seq: extra.seq ?? 0, id, group: 'self' as const, source, ...(extra.mode ? { mode: extra.mode } : {}),
  text: `Each Tune Strain - Interfered stack on the target: ${0.12 * (extra.per ?? 1)}% more DMG per point of Tune Break Boost`,
  condition: stacks(`${'Tune Strain - Interfered'} stacks on the target`, 6, { start: 0 }),
  mods: [{ key: 'amplify' as const, value: 0, fromStat: { stat: 'tuneBreakBoost' as const, over: 0, per: 0.12 * (extra.per ?? 1), max: 1000 } }],
  appliesTo: { label: 'all their hits' },
});

// ---------------------------------------------------------------- resources

/** One of a Resonator's resources (Frostheart, Ring of Chainsaw…): resources.ts. */
export interface Resource {
  /** its name in Resource (what skill lines' `gains` / `spends` use) */
  name: string;
  /** where the rotation machine keeps it (state.res[key]) */
  key: string;
  /** as the game names it; shown on the rotation buttons */
  label: string;
  max: number;
  /** the game data's per-hit gain slot for it (damage.json SpecialEnergy1..5 → 0..4), when the data has it */
  dataSlot?: number;
  /** the data stores it this many times too big (Qingxiao's, Rover: Electro's: ×100) */
  dataScale?: number;
  /** a sequence raises the max: { seq: 3, max: 5, source: Sequence.S3 } */
  maxFrom?: { seq: number; max: number; source: string };
}

/** A Resonator's resources at a sequence (a `maxFrom` that's unlocked raises the max). */
export const resourcesAt = <T extends Record<string, Resource>>(list: T, sequence: number): T =>
  Object.fromEntries(Object.entries(list).map(([k, r]) => [k, r.maxFrom && sequence >= r.maxFrom.seq ? { ...r, max: r.maxFrom.max } : r])) as T;

/**
 * A Resonator's resources, by name:
 *   export const Resource = resources({ Frostheart: { label: 'Frostheart', max: 300, dataSlot: 1 }, … });
 * `key` defaults to the name with a lower-case first letter ("Frostheart" → state.res.frostheart).
 */
export function resources<K extends string>(list: Record<K, Omit<Resource, 'key' | 'name'> & { key?: string }>): Record<K, Resource> {
  return Object.fromEntries(Object.entries(list).map(([name, r]) => {
    const def = r as Omit<Resource, 'key' | 'name'> & { key?: string };
    return [name, { ...def, name, key: def.key ?? name[0].toLowerCase() + name.slice(1) }];
  })) as Record<K, Resource>;
}

/** A resource's value after adding `n`, kept between 0 and its max. */
export const add = (res: Record<string, number> | undefined, r: Resource, n: number) => Math.max(0, Math.min(r.max, (res?.[r.key] ?? 0) + n));

/** What a rotation button shows for a resource. */
export const gauge = (r: Resource, value: number) => ({ label: r.label, value, max: r.max });

// ---------------------------------------------------------------- skill lines

/** A skill line's numbers in the game data (generated by scripts/resonatorSkills.ts; `npm run data:build` refreshes them). */
export interface LineData {
  /** the multiplier at max skill level, as the game writes it ("79.31%*2+158.61%") */
  multiplier: string;
  scaling: string;
  element: string;
  /** damage type of its hits ("Heavy"; "Basic/Liberation" when they differ) */
  type: string;
  /** Concerto / Resonance Energy all its hits give (before Energy Regen) */
  concerto?: number;
  energy?: number;
  /** own-gauge gain of all its hits, by data slot (Resource.dataSlot) */
  gauges?: Partial<Record<number, number>>;
  /** the skill's icon in the game files */
  skillIcon?: string;
}

/**
 * A change to a line's numbers that only holds from a sequence on (`seq`), or in a situation the machine tracks
 * (`when`, in words: 'after Resonance Skill', 'Seal Master'), or both. `source` says where it comes from
 * (Sequence.S3, Inherent.X). Gains / spends / Concerto / Energy add to the line's own; `inflicts` replaces the stacks.
 *   changes: [{ seq: 3, source: Sequence.S3, gains: { MusicalEssence: 1 } }]
 */
export interface LineChange<R extends string = string> {
  seq?: number;
  when?: string;
  source: string;
  gains?: Partial<Record<R, number>>;
  spends?: Partial<Record<R, number>>;
  concerto?: number;
  energy?: number;
  /** Concerto the move costs (Rover: Electro's held Overshock) */
  spendConcerto?: number;
  /** Negative Status stacks it inflicts instead */
  inflicts?: { stacks: number };
}

/**
 * A buff that only touches this skill line (or a few, when the same upgrade is attached to each): a sequence's
 * "multiplier +125%", an inherent's "Crit. DMG +40% for this skill". Same fields as a buff in buffs.ts, without
 * `appliesTo.rows`: the lines it's on are its rows. `label` names them in the Buffs tab ("Frost Splinter and Bitterfrost").
 * The registry turns it into a normal buff, so the Buffs tab, damage and the optimizer treat it like any other.
 */
export type LineUpgrade = Omit<Effect, 'appliesTo' | 'group'> & { group: Effect['group']; seq: number; maxSeq?: number; label?: string };

/** An upgrade several lines share: define it once, put it in each line's `upgrades`. */
export const upgrade = (u: LineUpgrade): LineUpgrade => u;

/**
 * One damage line of a skill (skills.ts): the game data's numbers plus what this project adds per line.
 * It is also the line's id (`kind` + `label`), so buffs use it in `appliesTo.rows` and machines in `ref(...)`.
 */
export interface SkillLine<R extends string = string> extends RowId {
  data: LineData;
  /** resources its hits give, on top of the data's gauges (Resource name → amount) */
  gains?: Partial<Record<R, number>>;
  /** resources it costs */
  spends?: Partial<Record<R, number>>;
  /** Concerto / Resonance Energy the kit text gives when it's cast, on top of the data's */
  concerto?: number;
  energy?: number;
  /** Negative Status stacks it inflicts */
  inflicts?: Omit<StatusRow, 'rows'>;
  /** Tune Rupture / Tune Strain - Shifting it inflicts on hit (only in that Resonance Mode, when given) */
  shifts?: Shift[];
  /** what changes its numbers: from a sequence, or in a situation (see LineChange) */
  changes?: LineChange<R>[];
  /** buffs that touch only this line: its sequence / inherent multiplier and crit upgrades (see LineUpgrade) */
  upgrades?: LineUpgrade[];
  /** how long the move it starts takes (seconds from one input to the next), measured from a recording */
  seconds?: number;
  /** its in-combat button icon (public/img hud:<character id>:<icon>, e.g. 'A2') */
  icon?: string;
}

/**
 * The line maker for one Resonator, typed to its resources:
 *   const line = lineOf<ResourceName>();
 *   FrostSplinter: line('Normal', 'Heavy Attack - Frost Splinter: Present Self DMG', { data: {…}, spends: { Dedication: 300 } }),
 */
export const lineOf = <R extends string>() => (kind: RowId['kind'], label: string, fields: Omit<SkillLine<R>, 'kind' | 'label'>): SkillLine<R> =>
  ({ kind, label, ...fields });

const addTo = (a: Partial<Record<string, number>> | undefined, b: Partial<Record<string, number>> | undefined) => {
  if (!b) return a;
  const out: Record<string, number> = { ...(a as Record<string, number>) };
  for (const [k, v] of Object.entries(b)) out[k] = (out[k] ?? 0) + (v ?? 0);
  return out;
};

/**
 * A Resonator's lines at a sequence: every `changes` entry from that sequence on, with no `when`, is folded into the
 * line's numbers; those with a `when` stay for the machine to ask for (gainOf(…, when)). Machines call this once:
 *   const Skill = atSequence(Skills, sequence);
 */
export function atSequence<T extends Record<string, SkillLine>>(lines: T, sequence: number): T {
  return Object.fromEntries(Object.entries(lines).map(([k, l]) => {
    const due = (l.changes ?? []).filter((c) => (c.seq ?? 0) <= sequence);
    const now = due.filter((c) => !c.when);
    const line: SkillLine = { ...l, changes: due.filter((c) => c.when) };
    for (const c of now) {
      line.gains = addTo(line.gains, c.gains);
      line.spends = addTo(line.spends, c.spends);
      if (c.concerto) line.concerto = (line.concerto ?? 0) + c.concerto;
      if (c.energy) line.energy = (line.energy ?? 0) + c.energy;
      if (c.inflicts && line.inflicts) line.inflicts = { ...line.inflicts, stacks: c.inflicts.stacks };
    }
    return [k, line];
  })) as T;
}

/** The line's `when` changes that hold now (`when` names the situation, as the line writes it). */
const whenOf = (line: SkillLine, when?: string) => (when ? (line.changes ?? []).filter((c) => c.when === when) : []);

/** What a line gives of a resource: the data's gauge for it (if the data has it), its `gains`, and a `when` change. */
export function gainOf(line: SkillLine, r: Resource, when?: string) {
  const fromData = r.dataSlot === undefined ? 0 : (line.data.gauges?.[r.dataSlot] ?? 0) / (r.dataScale ?? 1);
  const own = (line.gains as Record<string, number> | undefined)?.[r.name] ?? 0;
  return fromData + own + whenOf(line, when).reduce((a, c) => a + ((c.gains as Record<string, number> | undefined)?.[r.name] ?? 0), 0);
}

/** What a line costs of a resource (plus a `when` change). */
export const spendOf = (line: SkillLine, r: Resource, when?: string) =>
  ((line.spends as Record<string, number> | undefined)?.[r.name] ?? 0) + whenOf(line, when).reduce((a, c) => a + ((c.spends as Record<string, number> | undefined)?.[r.name] ?? 0), 0);

/** Concerto / Energy / Concerto cost a `when` change adds to a line (its own are read by the move). */
export const extraOf = (line: SkillLine, what: 'concerto' | 'energy' | 'spendConcerto', when: string) =>
  whenOf(line, when).reduce((a, c) => a + (c[what] ?? 0), 0);

/** Negative Status stacks a line inflicts in a `when` situation (0 when none). */
export const inflictsWhen = (line: SkillLine, when: string) => whenOf(line, when).reduce((a, c) => a + (c.inflicts?.stacks ?? 0), 0);

/**
 * Reading and changing resources in a machine state (`res`), by Resource:
 *   const { get, plus, set } = using(r);
 *   get(Frostheart) >= 100 · keep({}, plus(Frostheart, gainOf(Skill.X, Frostheart))) · set(Frostheart, 0)
 * `plus` and `set` stay between 0 and the resource's max.
 */
export const using = (res: Record<string, number>) => ({
  get: (x: Resource) => res[x.key] ?? 0,
  plus: (x: Resource, n: number) => ({ [x.key]: add(res, x, n) }),
  set: (x: Resource, n: number) => ({ [x.key]: Math.max(0, Math.min(x.max, n)) }),
});
