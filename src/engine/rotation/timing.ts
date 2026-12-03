import type { Character, GameData } from '../../data/types';
import type { Build, Effect } from '../types';
import type { GameEvent, Move, TimingKind } from './machine';
import { KITS, RECORDED_TIMES, STATUS_ROWS, TUNE_KITS, TUNE_ROWS } from '../resonators';
import { STATUS_NAMES, Tune } from '../enums';
import { MARK_BY, TUNE_MARKS } from './tune';
import { KIT_INFLICTS, type Mark as Status } from './status';

/**
 * Default action times in seconds, by kind of action. Placeholders until clip / recording timings land;
 * every rotation step can override its own time.
 */
export const DEFAULT_TIMES: Record<TimingKind, number> = {
  basic: 0.6, heavy: 1.2, skill: 1.0, liberation: 2.0, echo: 0.8, intro: 1.2, outro: 0, forte: 1.0, dodge: 0.5, air: 0.9,
};

/**
 * Tower of Adversity stops the clock during Resonance Liberation animations; this is what's left. Measured from the
 * owner's ToA recordings (2026-11-27): 0.12 / 0.14 / 0.15 s read frame by frame, 0.12–0.27 s over 26 cinematics read
 * automatically (those run high by up to a frame at each end).
 */
export const FROZEN_LIBERATION_TIME = 0.15;

export type TimeSource = 'recorded' | 'estimate' | 'default' | 'frozen';

/**
 * How long a move takes when the step doesn't set its own time: recorded (its first skill line's `seconds`, then the
 * Resonator's timings by move label / kind of action), then the machine's estimate, then the default.
 */
export function actionTime(character: string, move: Pick<Move, 'label' | 'timing' | 'seconds' | 'stopsClock'> & { rows?: Move['rows'] }, freezeLiberation = false): { seconds: number; source: TimeSource } {
  if ((move.timing === 'liberation' || move.stopsClock) && freezeLiberation && move.seconds === undefined) return { seconds: FROZEN_LIBERATION_TIME, source: 'frozen' };
  const r = RECORDED_TIMES[character];
  // "Sawring - Eradication (40 Ring of Chainsaw spent)" also matches "Sawring - Eradication"
  const rec = move.rows?.[0]?.line?.seconds ?? r?.moves?.[move.label] ?? r?.moves?.[move.label.replace(/ \([^)]*\)$/, '')] ?? r?.kinds?.[move.timing];
  if (rec !== undefined) return { seconds: rec, source: 'recorded' };
  if (move.seconds !== undefined) return { seconds: move.seconds, source: 'estimate' };
  return { seconds: DEFAULT_TIMES[move.timing], source: 'default' };
}

/**
 * What starts a timed buff: an action, inflicting a Negative Status ("inflict:Havoc Bane"), a hit with damage ("hit"),
 * or a hit on a target that has a status ("hit:Spectro Frazzle"; "hit:any" = any Negative Status).
 */
export type Trigger = GameEvent | `inflict:${Status}` | 'hit' | `hit:${Status}` | 'hit:any';

export interface TimedRule {
  /** events that start (or refresh) the buff ("After Intro or Liberation": either) */
  on: Trigger[];
  /** whose event: the effect's owner (the build's Resonator, or the teammate it comes from) */
  seconds: number;
  /** anyone in the team's event counts ("Team inflicted …"), not only the owner's */
  anyone?: true;
  /** up while the target has one of these Negative Statuses ("Target has Aero Erosion"); `on` / `seconds` unused */
  whileOn?: Status[];
  /** a stack buff whose stacks are this status's stacks on the target ("Havoc Bane stacks on the target") */
  stacksOf?: Status;
  /** a stack buff counted from its `on` events (the effect's `stackOn`); `seconds` = how long stacks last */
  stack?: { max: number; cooldown: number; each: boolean; gain: number };
  /** Outro buffs that only reach the Resonator switched in, and end when they leave */
  incomingOnly?: boolean;
  /** only when the starting event carried at least this much of a tag (Suisui's 400+ / 600 Floral Epistle Outro) */
  needs?: { tag: string; min: number };
}

const plain = (s: string) => s.replace(/\[\/?c[^\]]*\]/g, '').replace(/\s+/g, ' ');
const secondsIn = (s: string) => { const m = plain(s).match(/\bfor (\d+(?:\.\d+)?) ?s\b/); return m ? Number(m[1]) : undefined; };

/** Which events in a condition's own words start it ("After Intro or Liberation" → intro, liberation). */
function eventsOf(label: string): GameEvent[] {
  const found: [number, GameEvent][] = [];
  const add = (re: RegExp, ev: GameEvent) => { const m = label.match(re); if (m?.index !== undefined) found.push([m.index, ev]); };
  add(/\bOutro\b/i, 'outro'); add(/\bIntro\b/i, 'intro'); add(/\bLiberation\b/i, 'liberation'); add(/Resonance Skill|(?<!Intro |Echo |Outro )\bSkill\b/, 'skill');
  add(/Echo Skill/i, 'echo'); add(/Heavy Attack|\bHeavy\b/, 'heavy'); add(/Basic Attack|\bBasic\b/, 'basic'); add(/\bTune Break\b/, 'tuneBreak');
  return [...new Set(found.sort((x, y) => x[0] - y[0]).map(([, e]) => e))];
}

/**
 * How long a buff lasts, if the engine can tell. Outro buffs from teammates: from the Outro skill's own text
 * ("for 20s", default 14s). Other toggles starting with a plain action ("After casting Resonance Liberation")
 * that also say how long they last. Negative Status triggers (see `timedRule`). Anything else stays a toggle.
 */
/** The game text an effect comes from: its weapon passive, sonata piece or main echo skill. */
function sourceText(e: Effect, data?: GameData): string {
  if (!data) return '';
  const src = e.source.replace(/^Teammate \d \([^)]+\) · /, '');
  const w = src.match(/^(.*) R(\d)$/);
  if (w) return data.weapons.find((x) => x.name === w[1])?.passive?.descriptions?.[Number(w[2]) - 1] ?? '';
  const set = src.match(/^(.*) (\d)pc$/);
  if (set) return data.sonatas.find((x) => x.name === set[1])?.effects.find((p) => p.pieces === Number(set[2]))?.description ?? '';
  const echo = src.match(/^Main echo · (.*)$/);
  if (echo) return data.echoes.find((x) => x.name === echo[1])?.skill?.description ?? '';
  return '';
}

/** sourceText, plus main echoes from a teammate (source = the echo's name, "Phantom: " or not). */
function gearText(e: Effect, data?: GameData): string {
  const name = e.source.replace(/^Teammate \d \([^)]+\) · /, '');
  return sourceText(e, data) || (data?.echoes.find((x) => x.name.replace(/^Phantom:\s*/, '') === name)?.skill?.description ?? '');
}

const PHRASE: Record<GameEvent, RegExp> = {
  liberation: /Resonance Liberation/i, skill: /Resonance Skill/i, intro: /Intro Skill/i, outro: /Outro Skill/i,
  echo: /Echo Skill/i, heavy: /Heavy Attack/i, basic: /Basic Attack|Normal Attack/i, forte: /Forte/i, tuneBreak: /Tune Break/i,
};

/** Seconds from the sentence of a text that talks about the event ("…after casting Resonance Liberation … for 15s"). */
function secondsFor(text: string, on: (GameEvent | RegExp)[], onlySentence = true) {
  // "Crit. Rate" doesn't end a sentence
  const sentences = plain(text).split(/(?<=(?<!Crit)\.)\s/).filter((x) => secondsIn(x) !== undefined);
  const hit = sentences.find((x) => on.some((ev) => (typeof ev === 'string' ? PHRASE[ev] ?? /$^/ : ev).test(x))) ?? (onlySentence && sentences.length === 1 ? sentences[0] : undefined);
  return hit ? secondsIn(hit) : undefined;
}

const STATUSES: Status[] = [...STATUS_NAMES, 'Unseen Snare', ...TUNE_MARKS];

/** "Inflicted Havoc Bane" / "Team inflicted a Negative Status" / "Target has Aero Erosion": the statuses, or undefined
 * when any part isn't a Negative Status the simulator tracks ("…or gained Unison", Tune Strain). */
function statusCondition(label: string): { statuses: Status[]; team: boolean; target: boolean } | undefined {
  const m = label.match(/^(Team )?(?:inflicted|inflicting|applied) (.+)$/i) ?? label.match(/^()Target has (.+)$/);
  if (!m) return undefined;
  const parts = m[2].split(/ or | \/ /).map((x) => x.trim());
  const statuses = parts.flatMap((p) => (/^a Negative Status$/i.test(p) ? STATUSES.filter((s) => !(TUNE_MARKS as string[]).includes(s)) : STATUSES.filter((s) => s === p)));
  if (parts.some((p) => !/^a Negative Status$/i.test(p) && !STATUSES.includes(p as Status))) return undefined;
  return { statuses, team: !!m[1], target: /^Target has/.test(label) };
}

/**
 * Can this Resonator inflict the status in a rotation (a skill line of theirs inflicts it)? Glacio Bite is Chafe. Tune:
 * their lines' Shifting; Interfered follows Shifting (any Tune Break turns it), or their own Tune Rupture response.
 */
const shifts = (name: string, s: Status) => Object.values(TUNE_ROWS[name] ?? {}).some((l) => l.some((x) => x.state === s));
const inflicts = (name: string | undefined, s: Status): boolean => !!name && (Object.values(STATUS_ROWS[name] ?? {}).some((i) => i.status === s)
  || !!KIT_INFLICTS[name]?.includes(s) || !!MARK_BY[name]?.includes(s as never) || shifts(name, s)
  || (s === Tune.RuptureInterfered && (shifts(name, Tune.RuptureShifting) || !!TUNE_KITS[name]?.rupture))
  || (s === Tune.StrainInterfered && shifts(name, Tune.StrainShifting)));

/**
 * `build` (the build the effect is collected for, with its team) lets Negative Status triggers be timed: only when
 * someone who can set them off inflicts that status in a rotation; otherwise they stay toggles.
 */
export function timedRule(e: Effect, owner: Character | undefined, data?: GameData, build?: Build): TimedRule | undefined {
  const team = () => [owner?.name, ...(build && data ? [build.characterId, ...(build.team ?? []).map((t) => t?.characterId)].map((id) => data.characters.find((c) => c.id === id)?.name) : [])];
  if (e.condition?.kind === 'stacks' && e.stackOn) {
    // stacks from events; ones that need a status (inflicting it, hitting a target with it) only when someone inflicts it
    const needs = e.stackOn.on.map((x) => (x === 'hit:any' ? STATUS_NAMES : /^(?:inflict|hit):/.test(x) ? [x.replace(/^\w+:/, '') as Status] : undefined));
    if (needs.every((n) => n) && !needs.some((n) => n!.some((s) => team().some((name) => inflicts(name, s))))) return undefined;
    const { on, seconds, cooldown = 0, each = false, gain = 1 } = e.stackOn;
    return { on, seconds, stack: { max: e.condition.max, cooldown, each, gain } };
  }
  if (e.condition?.kind === 'stacks') {
    // "Havoc Bane stacks on the target" / "Aero Erosion stacks": the status's stacks, when someone in the team inflicts it
    const s = STATUSES.find((x) => e.condition!.label === `${x} stacks` || e.condition!.label === `${x} stacks on the target`);
    return s && build && team().some((n) => inflicts(n, s)) ? { on: [], seconds: 0, stacksOf: s } : undefined;
  }
  if (!e.condition || e.condition.kind !== 'toggle') return undefined;
  if (e.timed) return { on: e.timed.on, seconds: e.timed.seconds, ...(e.timed.anyone ? { anyone: true as const } : {}) };
  // "Team cast a Tune Break": anyone's Tune Break, for the time its text gives
  if (/^Team cast a Tune Break$/i.test(e.condition.label)) {
    const seconds = secondsIn(e.text) ?? secondsFor(sourceText(e, data), ['tuneBreak']);
    return seconds ? { on: ['tuneBreak'], seconds, anyone: true } : undefined;
  }
  const fromTeammate = /^t\d\./.test(e.id);
  // a teammate's set / main echo / weapon (teammateGear.ts): the action its text starts with ("Outro after Echo Skill: …"
  // is the Outro), "incoming" / "next Resonator" = only the one switching in, the duration from the game text
  if (fromTeammate && /^t\d\.[swe]\./.test(e.id)) {
    const on = eventsOf(e.text.split(':')[0]).slice(0, 1);
    const text = gearText(e, data);
    const seconds = on.length ? secondsFor(text, on) ?? secondsIn(text) : undefined;
    if (seconds) return { on, seconds, ...(on[0] === 'outro' && /\b(incoming|next) Resonator/i.test(`${e.text} ${text}`) ? { incomingOnly: true } : {}) };
  }
  const outroText = owner?.skills.find((s) => s.kind === 'Outro')?.description ?? '';
  if (fromTeammate && (/\bOutro\b/.test(e.source) || /\bOutro\b/i.test(e.condition.label))) {
    // Most Outro buffs (supports especially) run their full time whoever is on the field; ones for "the incoming
    // Resonator" end when that Resonator leaves. The duration comes from the sentence about that buff.
    const text = plain(outroText);
    const incomingOnly = /incoming Resonator/i.test(e.text) || /incoming Resonator/i.test(e.condition.label);
    const sentence = incomingOnly ? text.split(/(?<=\.)\s/).find((x) => /incoming Resonator/i.test(x) && secondsIn(x)) : undefined;
    const need = `${e.condition.label} ${e.text}`.match(/(\d+)\+? Floral Epistle/);
    return { on: ['outro'], seconds: secondsIn(e.text) ?? secondsIn(sentence ?? text) ?? 14, incomingOnly, ...(need ? { needs: { tag: 'Floral Epistle', min: Number(need[1]) } } : {}) };
  }
  // a sequence buff's duration is in the sequence's own text ("for 30s")
  const sq = e.source.replace(/^Teammate \d \([^)]+\) · /, '').match(/^S(\d) ·/);
  const status = statusCondition(e.condition.label);
  if (status) {
    const who = status.team || status.target ? team() : [owner?.name];
    const statuses = status.statuses.filter((s) => who.some((n) => inflicts(n, s)));
    // nobody who could set it off inflicts it: off when every one of them is modelled, else the toggle decides
    if (build && !statuses.length && who.every((n) => n && KITS[n])) return { on: [], seconds: 0 };
    if (!build || !statuses.length) return undefined;
    if (status.target) return { on: [], seconds: 0, whileOn: statuses };
    const seconds = secondsIn(e.text) ?? (sq ? secondsIn(owner?.sequences?.[Number(sq[1]) - 1]?.description ?? '') : undefined)
      // only a sentence about inflicting it ("After inflicting Glacio Chafe … for 12s"), not just any duration in the text
      ?? secondsFor(sourceText(e, data), statuses.map((s) => new RegExp(`\\b(?:inflict|appl)\\w* (?:\\w+ ){0,2}${s}`, 'i')), false);
    return seconds ? { on: statuses.map((s) => `inflict:${s}` as const), seconds, ...(status.team ? { anyone: true as const } : {}) } : undefined;
  }
  const on = eventsOf(e.condition.label);
  if (!on.length) return undefined;
  // the duration: the effect's own text, its sequence's text, or its weapon / sonata / echo text
  const seconds = secondsIn(e.text) ?? (sq ? secondsIn(owner?.sequences?.[Number(sq[1]) - 1]?.description ?? '') : undefined) ?? secondsFor(sourceText(e, data), on);
  if (on && seconds) return { on, seconds };
  return undefined;
}

export function characterOf(data: GameData, id: number) { return data.characters.find((c) => c.id === id); }

/**
 * Concerto a weapon's passive restores on an action ("When Resonance Skill is cast, restores 16 Concerto Energy",
 * "Casting Resonance Liberation restores 8 points of Concerto Energy, triggered once every 20s").
 */
export function weaponConcerto(weapon: { id: number; rank: number } | undefined, data: GameData): { on: GameEvent; amount: number; cooldown: number }[] {
  const w = weapon && data.weapons.find((x) => x.id === weapon.id);
  const text = plain(w?.passive?.descriptions?.[weapon!.rank - 1] ?? '');
  const out: { on: GameEvent; amount: number; cooldown: number }[] = [];
  for (const sentence of text.split(/(?<=\.)\s/)) {
    const amount = sentence.match(/restores? (\d+) (?:points of )?Concerto Energy/i)?.[1];
    if (!amount) continue;
    const on: GameEvent | undefined = /Resonance Liberation/i.test(sentence) ? 'liberation' : /Resonance Skill/i.test(sentence) ? 'skill' : /Intro Skill/i.test(sentence) ? 'intro' : undefined;
    if (!on) continue;
    out.push({ on, amount: Number(amount), cooldown: Number(sentence.match(/once every (\d+(?:\.\d+)?)s/)?.[1] ?? 0) });
  }
  return out;
}
