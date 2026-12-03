import type { Character, NegativeStatus, Skill, SkillKind } from '../../data/types';
import { extraOf, type SkillLine } from '../resonators/define';

/**
 * Building blocks for rotation machines (one per Resonator, in resonators/<name>/machine.ts).
 *
 * A machine turns button presses into the moves the game performs: every Resonator has the same buttons (Basic,
 * Heavy, Skill, Liberation, Echo) plus kit specials (Hiyuki's Iai Stance); a press becomes whatever that button does
 * right now (Heavy with full Whiteout Bitterfrost is Bitterfrost). The rotation shows the press; the math uses the
 * real row. Resonators without a machine use `genericMachine`.
 *
 * Contents: the types (Move, MachineState, Machine…), move helpers (`mk`, `ref`, `moveName`), shared buttons
 * (BASE_BUTTONS, JUMP) and `genericMachine`. A Resonator's resources and per-line values come from their
 * resources.ts / skills.ts (resonators/define.ts: gainOf, spendOf, using, gauge).
 */

/** Things that happen in a rotation; timed buffs start on them. */
export type GameEvent = 'basic' | 'heavy' | 'skill' | 'liberation' | 'echo' | 'intro' | 'outro' | 'forte' | 'tuneBreak'
  /** a kit's own named moment a buff starts on (an effect's `timed.on`): 'kit:Visual Impact' */
  | `kit:${string}`;
/** The plain actions (no kit events): what a custom buff can start on. */
export type ActionEvent = Exclude<GameEvent, `kit:${string}`>;

export interface Button { id: string; label: string; kind: SkillKind; hint?: string }

export interface RowRef {
  skillKind: SkillKind;
  row: string;
  /** extra multiplier from another row, `times` over (Hiyuki: Blade Liberation's bonus per Snowforged Blade) */
  bonus?: { row: string; times: number };
  /** the row hits this many times in the move (Lucilla: one Oblivion per Photo) */
  times?: number;
  /** the Resonator's skill line it came from (skills.ts): its measured time and icon */
  line?: SkillLine;
}

/** A choice on one press (Lucilla's Skill: Spotlight or Compensate; Hiyuki: how many Snowforged Blades). */
export interface Choice { label: string; options: string[]; value: number }

/** One resolved move: what it hits with, how long it takes, what it triggers. */
export interface Move {
  /** what's shown: "Heavy Attack - Bitterfrost: Foreclaimed Self" */
  label: string;
  /** the skill it belongs to (its icon) */
  kind: SkillKind;
  rows: RowRef[];
  timing: TimingKind;
  events: GameEvent[];
  /** a skill cast: the skill's own Concerto Regen / Resonance Cost rows apply */
  cast?: boolean;
  /** something isn't right (a resource is missing); the move is still counted */
  warn?: string;
  /** Concerto the kit text gives on top of the data ("Spotlight restores 20 Concerto") */
  concerto?: number;
  /** Concerto the move spends (Rover: Electro's held Overshock: 60); a warning when there isn't enough */
  spendConcerto?: number;
  /** Resonance Energy the kit text gives on top of the data (before Energy Regen) */
  energy?: number;
  /** a choice the step can change */
  choice?: Choice;
  /** numbers buffs can depend on (Suisui's Outro: Floral Epistle spent) */
  tags?: Record<string, number>;
  /** default time when it isn't one action of its kind (Lucilla's whole held Tracing Forms string) */
  seconds?: number;
  /**
   * Tower of Adversity stops the clock during it, like a Liberation (Hiyuki's Bitterfrost: the ToA timer stands still
   * for its whole 2.2 s animation in the owner's recording). Liberations stop it without this.
   */
  stopsClock?: boolean;
  /** the name its "<name> Concerto Regen" / "<name> Resonance Cost" rows use, when the move has no damage row */
  named?: string;
  /** stack counts this move sets for its own hits, by effect id (Lucilla S6: Remembrance = Photos spent) */
  levels?: Record<string, number>;
  /** Glacio Chafe stacks the move inflicts on the target */
  chafe?: number;
  /** consumes 10 Glacio Bite to trigger Frostbind when the target has 10+ (Hiyuki: Inward Vision, Iai) */
  frostbind?: boolean;
  /** a move that only comes up when something is ready (Bitterfrost, Awakening Spring…): its button lights up then */
  special?: boolean;
  /** the in-combat button icon (images `hud:<character id>:<icon>`, e.g. 'A3'), when it isn't the skill's own */
  icon?: string;
}

/** Stacks of a Negative Status a damage row inflicts. */
export interface Inflicts {
  status: NegativeStatus;
  stacks: number;
  /** from this sequence on it inflicts this many instead: [sequence, stacks] */
  fromSeq?: [number, number];
  /** only in this Resonance Mode (its condition key and option index) */
  mode?: { key: string; is: number };
}


export type TimingKind = 'basic' | 'heavy' | 'skill' | 'liberation' | 'echo' | 'intro' | 'outro' | 'forte' | 'dodge' | 'air';

/** Combo position plus whatever the kit tracks (forms, resources). */
export interface MachineState {
  stage: number;
  family: string;
  form?: string;
  next?: number;
  res?: Record<string, number>;
  /** in the air (some moves launch, some only work airborne, plunges land) */
  air?: boolean;
}

/**
 * Unison (Suoming, Hsin in Resonance Mode - Unison): `res.unison` = 1 while the Resonator has it. Switching out then
 * triggers their Outro and the incoming Intro without full Concerto, and only Unison is consumed (the simulator
 * keeps their Concerto). The incoming Intro is pressed with option 1 (Unison Response) for Resonators who can respond.
 */
export const UNISON_RESPONSE = 1;

export interface Machine {
  /** the buttons: Basic, Heavy, Skill, Liberation, Echo, then specials */
  buttons: Button[];
  /** every damaging move, for anything the buttons don't reach */
  exact: Button[];
  initial: () => MachineState;
  /** `option`: the step's pick for the move's choice (undefined = the default) */
  press: (s: MachineState, button: string, option?: number) => { move: Move; state: MachineState };
  /** state after being switched out (combos and stances reset) */
  swappedOut: (s: MachineState) => MachineState;
  /** resources worth showing ("Dedication 200") */
  gauges?: (s: MachineState) => { label: string; value: number; max: number }[];
}

// "Basic Attack - Present Self Stage 3 DMG" or a bare "Stage 3 DMG" (many kits' plain Basic Attack)
const STAGE = /^(?:(.*?) )?Stage (\d+)(?: DMG)?$/;
// "Basic Attack 2 DMG", "Moonring - Basic Attack 2 DMG"
const NUMBERED = /^(.*\bBasic Attack) (\d+)(?: DMG)?$/;
const TYPED = /^(Basic Attack|Heavy Attack|Mid-air|Plunging|Dodge|Resonance Skill|Resonance Liberation|Intro Skill|Outro Skill|Echo Skill)\b/;
const PREFIX: Record<SkillKind, string> = {
  Normal: 'Normal Attack', Skill: 'Resonance Skill', Liberation: 'Resonance Liberation', Forte: 'Forte Circuit', Intro: 'Intro Skill', Outro: 'Outro Skill',
} as Record<SkillKind, string>;

/** "Type - Name" for a damage row: "Resonance Liberation - Foreclaiming: Inward Vision", "Intro Skill - Frostedge". */
export function moveName(skill: Pick<Skill, 'kind' | 'name'>, rowLabel?: string) {
  const base = (rowLabel ?? '').replace(/ DMG$/, '').trim();
  if (TYPED.test(base)) return base;
  if (!base || /^(Skill|DMG|Skill DMG)$/i.test(base)) return `${PREFIX[skill.kind] ?? skill.kind} - ${skill.name}`;
  return `${PREFIX[skill.kind] ?? skill.kind} - ${base}`;
}

/** The skill a row belongs to. */
export function skillOfRow(c: Character, ref: RowRef) {
  return c.skills.find((s) => s.kind === ref.skillKind && s.rows.some((r) => r.label === ref.row));
}

export const rowsOf = (c: Character, kind: SkillKind) => c.skills.filter((s) => s.kind === kind).flatMap((s) => s.rows.filter((r) => r.hits?.length).map((r) => r.label));
/** A damage row in a move: `ref(Row.FrostSplinter)`, `ref(Row.Oblivion, { times: 3 })`. */
export const ref = (line: SkillLine, extra: Pick<RowRef, 'times' | 'bonus'> = {}): RowRef => ({ skillKind: line.kind, row: line.label, line, ...extra });
/** the same from a kind and label read off the data (the generic machine) */
const rowRef = (skillKind: SkillKind, row: string): RowRef => ({ skillKind, row });

/** A move from rows (named after its first row), or from a skill when it has no damage of its own. */
/**
 * `when`: a situation the machine is in (When.X of that Resonator): the lines' changes for it add their Concerto,
 * Energy and Concerto cost to the move.
 */
export function mk(c: Character, kind: SkillKind, rows: RowRef[], timing: TimingKind, events: GameEvent[], extra: Partial<Move> = {}, when?: string): Move {
  const skill = (rows[0] && skillOfRow(c, rows[0])) || c.skills.find((s) => s.kind === kind) || { kind, name: kind };
  const label = rows.length ? [...new Set(rows.map((r) => moveName(skillOfRow(c, r) ?? skill, r.row)))].join(' + ') : moveName(skill);
  // from its skill lines, unless the move sets its own: the first line's icon, the Concerto / Energy their text gives
  const icon = rows[0]?.line?.icon;
  const sum = (f: (l: SkillLine) => number) => rows.reduce((a, r) => a + (r.line ? f(r.line) : 0), 0);
  const concerto = sum((l) => (l.concerto ?? 0) + (when ? extraOf(l, 'concerto', when) : 0));
  const energy = sum((l) => (l.energy ?? 0) + (when ? extraOf(l, 'energy', when) : 0));
  const spendConcerto = when ? sum((l) => extraOf(l, 'spendConcerto', when)) : 0;
  return {
    label, kind: (skill as Skill).kind ?? kind, rows, timing, events,
    ...(icon ? { icon } : {}), ...(concerto ? { concerto } : {}), ...(energy ? { energy } : {}), ...(spendConcerto ? { spendConcerto } : {}), ...extra,
  };
}

/** Combo families of a skill kind ("Basic Attack - Present Self" → [Stage 1, 2, 3]). */
export function families(c: Character, kind: SkillKind) {
  const out = new Map<string, string[]>();
  for (const label of rowsOf(c, kind)) {
    const m = label.match(STAGE) ?? label.match(NUMBERED);
    if (!m) continue;
    const key = m[1] ?? '';
    const list = out.get(key) ?? [];
    list[Number(m[2]) - 1] = label;
    out.set(key, list);
  }
  return out;
}

export function timingOf(kind: SkillKind, label: string): TimingKind {
  if (kind === 'Liberation') return 'liberation';
  if (kind === 'Skill') return 'skill';
  if (kind === 'Intro') return 'intro';
  if (kind === 'Outro') return 'outro';
  if (/^Heavy/.test(label)) return 'heavy';
  if (/^Dodge/.test(label)) return 'dodge';
  if (/^Mid-air|Plunging/.test(label)) return 'air';
  return kind === 'Forte' ? 'forte' : 'basic';
}
export const eventOf = (t: TimingKind): GameEvent => (t === 'dodge' || t === 'air' ? 'basic' : t);

/** Every damaging move of a Resonator, typed: "Resonance Skill - Awakening Spring". */
export function exactButtons(c: Character): Button[] {
  const kinds: SkillKind[] = ['Normal', 'Skill', 'Liberation', 'Forte', 'Intro', 'Outro'];
  return kinds.flatMap((k) => c.skills.filter((s) => s.kind === k).flatMap((s) =>
    s.rows.filter((r) => r.hits?.length).map((r) => ({ id: `row:${k}|${r.label}`, label: moveName(s, r.label), kind: k }))));
}

export function exactPress(c: Character, id: string): Move {
  const [kind, label] = id.slice(4).split('|') as [SkillKind, string];
  const timing = timingOf(kind, label);
  return mk(c, kind, [rowRef(kind, label)], timing, [eventOf(timing)]);
}

export const BASE_BUTTONS: Button[] = [
  { id: 'basic', label: 'Basic Attack', kind: 'Normal' },
  { id: 'heavy', label: 'Heavy Attack', kind: 'Normal' },
  { id: 'skill', label: 'Resonance Skill', kind: 'Skill' },
  { id: 'liberation', label: 'Resonance Liberation', kind: 'Liberation' },
  { id: 'echo', label: 'Echo Skill', kind: 'Normal', hint: 'Main echo (its own hit is not counted yet)' },
];

/** Works for every Resonator: Basic cycles the first combo, the others use their skill's first move. */
export function genericMachine(c: Character): Machine {
  const fam = families(c, 'Normal');
  const entries = [...fam.entries()];
  const basic = entries.find(([k]) => /^Basic Attack/.test(k)) ?? entries.find(([k]) => k === '') ?? entries[0];
  const first = (kind: SkillKind, re?: RegExp) => rowsOf(c, kind).find((l) => !re || re.test(l));
  const heavy = first('Normal', /^Heavy Attack/);
  const skill = first('Skill');
  const lib = first('Liberation');
  const reset: MachineState = { stage: 0, family: '' };
  return {
    buttons: BASE_BUTTONS,
    exact: exactButtons(c),
    initial: () => ({ ...reset }),
    swappedOut: () => ({ ...reset }),
    press: (s, b) => {
      if (b === 'basic') {
        if (!basic) return { move: mk(c, 'Normal', [], 'basic', ['basic'], { label: 'Basic Attack', warn: 'No Basic Attack damage in the game data' }), state: s };
        const stages = basic[1].filter(Boolean);
        const n = s.family === basic[0] ? s.stage % stages.length : 0;
        return { move: mk(c, 'Normal', [rowRef('Normal', stages[n])], 'basic', ['basic']), state: { stage: n + 1, family: basic[0] } };
      }
      if (b === 'heavy') return { move: mk(c, 'Normal', heavy ? [rowRef('Normal', heavy)] : [], 'heavy', ['heavy'], heavy ? {} : { label: 'Heavy Attack' }), state: { ...reset } };
      if (b === 'skill') return { move: mk(c, 'Skill', skill ? [rowRef('Skill', skill)] : [], 'skill', ['skill'], { cast: true }), state: { ...reset } };
      if (b === 'liberation') return { move: mk(c, 'Liberation', lib ? [rowRef('Liberation', lib)] : [], 'liberation', ['liberation'], { cast: true }), state: { ...reset } };
      if (b === 'intro') return { move: mk(c, 'Intro', rowsOf(c, 'Intro').map((r) => rowRef('Intro', r)), 'intro', ['intro'], { cast: true }), state: { ...reset } };
      // the Outro leaves forms and resources as they are
      if (b === 'outro') return { move: mk(c, 'Outro', rowsOf(c, 'Outro').map((r) => rowRef('Outro', r)), 'outro', ['outro']), state: s };
      if (b === 'echo') return { move: { label: 'Echo Skill', kind: 'Normal', rows: [], timing: 'echo', events: ['echo'] }, state: s };
      if (b.startsWith('row:')) return { move: exactPress(c, b), state: { ...reset } };
      return { move: { label: b, kind: 'Normal', rows: [], timing: 'basic', events: [] }, state: s };
    },
  };
}


/**
 * Tune Break (Resonators with a TuneBreak skill), when the target's Off-Tune Level is full: the rotation places it
 * (Off-Tune Level isn't simulated). Turns Shifting on the target into Interfered (rotation/tune.ts). Its own damage
 * isn't in the game data: 0 here. Machines whose moves chain from it (Aemeath, Qingxiao: Basic → Stage 3) handle the
 * button themselves.
 */
export const TUNE_BREAK: Button = { id: 'tuneBreak', label: 'Tune Break', kind: 'TuneBreak', hint: 'When the target’s Off-Tune Level is full: turns Shifting into Interfered (its own DMG isn’t in the game data)' };
// shortcut: 1s is a placeholder (no recording yet), replace from a clip like the other action times
export const tuneBreakMove = (): Move => ({ label: 'Tune Break', kind: 'TuneBreak', rows: [], timing: 'skill', events: ['tuneBreak'], seconds: 1 });
export const withTuneBreak = (m: Machine): Machine => ({
  ...m,
  buttons: [...m.buttons, TUNE_BREAK],
  press: (s, b, o) => (b === TUNE_BREAK.id ? { move: tuneBreakMove(), state: { ...s, stage: 0, next: undefined } } : m.press(s, b, o)),
});

/** Jumping: no damage of its own; it cancels the move before it and puts them in the air (estimate: 0.3 s). */
export const JUMP: Button = { id: 'jump', label: 'Jump', kind: 'Normal', hint: 'Jump (cancels the move before it); Basic in the air does mid-air attacks' };
export const jump = (s: MachineState) => ({ move: { label: 'Jump', kind: 'Normal' as SkillKind, rows: [], timing: 'dodge' as TimingKind, events: [], seconds: 0.3 }, state: { ...s, stage: 0, next: undefined, air: true } });
