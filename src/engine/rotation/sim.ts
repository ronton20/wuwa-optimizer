import type { Character, GameData, NegativeStatus, Skill, SkillKind } from '../../data/types';
import { computeDamage, ECHO_ROW, echoSkill, matches, type HitContext } from '../damage/damage';
import { collectEffects, inMode, resolveEffects } from '../effects';
import type { ActiveEffect, Build, Effect } from '../types';
import { ref, skillOfRow, UNISON_RESPONSE, type Machine, type MachineState, type Move, type RowRef } from './machine';
import { machineFor } from './machineFor';
import { statusDamage, statusRow } from '../damage/negativeStatus';
import { STATUS_NAMES } from '../enums';
import { SNOW_RUST_BITE, statusTracker, type ChafeInfo, type StatusHit } from './status';
import { actionTime, characterOf, timedRule, weaponConcerto, type TimedRule, type Trigger } from './timing';

/** One press in the rotation. Switching to another Resonator happens before their first press. */
export interface RotationStep {
  char: number;
  button: string;
  /** seconds this press takes (overrides the default for its kind of action) */
  seconds?: number;
  /**
   * how this Resonator comes in when it's a switch. auto (default): Outro + Intro when the one leaving has full
   * Concerto, a plain switch otherwise. intro / quick force one or the other.
   */
  swap?: 'auto' | 'intro' | 'quick';
  /**
   * Swap-cancelled: the next step switches Resonators mid-animation. The move still lands (damage, Negative Statuses)
   * but takes no time. Concerto it gives on cast ("Concerto Regen" rows) counts toward the Outro; its hits' Concerto
   * arrives after it (checked: Chisa's Eradication, owner's ToA clip).
   */
  cancel?: boolean;
  /** pick for the move's choice (Spotlight / Compensate, Snowforged Blades used…) */
  option?: number;
}

export interface Rotation {
  id: string;
  name: string;
  teamId: string;
  steps: RotationStep[];
  /** Tower of Adversity: the clock stops during Liberation animations */
  freezeLiberation?: boolean;
  /** start with full Concerto (default: empty) */
  fullConcerto?: boolean;
  /** start with empty Resonance Energy (default: full) */
  emptyEnergy?: boolean;
}

/** `status`: a Negative Status hit, counted for the Resonator who applied it (`by`) */
export interface SimHit { row: RowRef; value: number; status?: NegativeStatus; by?: number }

/** One performed move (a press, or the Outro / Intro of a switch). */
export interface SimMove {
  /** index in rotation.steps */
  step: number;
  char: number;
  move: Move;
  /** 'swap' = Outro / Intro of a switch */
  via: 'press' | 'swap';
  t: number;
  seconds: number;
  damage: number;
  hits: SimHit[];
  /** timed buffs that were up when this move hit (short source names) */
  buffs: string[];
  /** every other buff that counted for this move (always on, or on by its toggle in the Buffs tab) */
  always: string[];
  /** this character's Concerto and Resonance Energy after the move */
  concerto: number;
  energy: number;
  maxEnergy: number;
  warn: string[];
  /** Glacio Chafe this move inflicted, and Hiyuki's Glacio Bite */
  chafe?: ChafeInfo;
}

export interface BuffLane {
  key: string;
  owner: number;
  label: string;
  rule: TimedRule;
  intervals: [number, number][];
}

export interface SimResult {
  moves: SimMove[];
  total: number;
  time: number;
  dps: number;
  byChar: Record<number, number>;
  lanes: BuffLane[];
  /** each Resonator's state after each step (what the buttons do next) */
  states: Map<number, MachineState>[];
  /** each Resonator's Resonance Energy after each step (off-field gains included) */
  energies: Map<number, number>[];
  /** how each switch happened, by step index */
  swaps: Record<number, 'intro' | 'quick'>;
}

interface Event { char: number; event: Trigger; t: number; incoming?: number; leftAt?: number; tags?: Record<string, number> }

/** "Outro · Rippling Waters — Reflecting Shadows (400+ Floral Epistle)" */
const short = (e: Effect) => `${e.source.replace(/^Teammate \d \([^)]+\) · /, '')}${e.condition?.label ? ` — ${e.condition.label}` : ''}`;
const ownerOf = (e: Effect, build: Build) => {
  const m = e.id.match(/^t(\d)\./);
  return m ? build.team?.[Number(m[1]) - 1]?.characterId ?? -1 : build.characterId;
};
const num = (v: string | undefined) => (v ? Number.parseFloat(v) || 0 : 0);
const nameOf = (row: string) => row.replace(/ DMG$/, '');

/** Share of the on-field Resonator's base hit Energy that each off-field teammate gains (wiki: Energy Regen). */
export const OFF_FIELD_ENERGY = 0.5;

/** Concerto, Resonance Energy (before Energy Regen) and Resonance Cost of a move, from the game data. */
export function moveResources(c: Character, move: Move, extra: Skill[] = []) {
  // onHit: the part of `concerto` that comes from the hits landing (the rest comes on cast: "Concerto Regen" rows,
  // text bonuses), which is what a swap cancel delays
  let concerto = 0, energy = 0, onHit = 0;
  const skills = [...c.skills, ...extra];
  const rowsOfKind = (kind: SkillKind) => skills.filter((s) => s.kind === kind).flatMap((s) => s.rows).map(costLabel);
  const find = (kind: SkillKind, label: string) => rowsOfKind(kind).find((r) => r.label === label);
  /** "Foreclaiming: Blade Liberation Resonance Cost" belongs to "Foreclaiming: Blade Liberation Base DMG" */
  const own = (kind: SkillKind, row: string, what: string) =>
    rowsOfKind(kind).find((r) => r.label.endsWith(` ${what}`) && nameOf(row).startsWith(r.label.slice(0, -what.length - 1)));
  for (const ref of move.rows) {
    const row = rowsOfKind(ref.skillKind).find((r) => r.label === ref.row);
    // a move's own "X Concerto Regen" row wins over the per-hit values
    const named = own(ref.skillKind, ref.row, 'Concerto Regen');
    const times = ref.times ?? 1;
    const hits = named ? 0 : (row?.hits ?? []).reduce((s, h) => s + (h.concerto ?? 0) * h.count, 0);
    concerto += times * (named ? num(named.values.at(-1)) : hits);
    onHit += times * hits;
    energy += times * (row?.hits ?? []).reduce((s, h) => s + (h.energy ?? 0) * h.count, 0);
  }
  concerto += move.concerto ?? 0;
  // what the hits generate; off-field teammates get half of it (flat restores from the text are the Resonator's own)
  const shared = energy;
  energy += move.energy ?? 0;
  // a move with no damage of its own takes its skill's named rows ("A Knight's Heartfelt Prayers Concerto Regen")
  if (move.named) concerto += num(find(move.kind, `${move.named} Concerto Regen`)?.values.at(-1));
  let cost = 0;
  if (move.cast) {
    concerto += num(find(move.kind, 'Concerto Regen')?.values.at(-1));
    if (move.kind === 'Liberation') {
      // named costs ("Blade Liberation Resonance Cost") mean the other Liberation moves are free (Inward Vision)
      const hasNamed = rowsOfKind('Liberation').some((r) => / Resonance Cost$/.test(r.label));
      const mine = move.rows[0] && own('Liberation', move.rows[0].row, 'Resonance Cost');
      const named = move.named && find('Liberation', `${move.named} Resonance Cost`);
      cost = named ? num(named.values.at(-1)) : mine ? num(mine.values.at(-1)) : hasNamed ? 0 : num(find('Liberation', 'Resonance Cost')?.values.at(-1));
    }
  }
  return { concerto, energy, cost, onHit, shared };
}

/** Some kits say "Resonance Energy Cost" (Mornye, Denia, Lynae, Luuk Herssen): read both as "Resonance Cost". */
const costLabel = <R extends { label: string }>(r: R): R => (/Resonance Energy Cost$/.test(r.label) ? { ...r, label: r.label.replace(/Resonance Energy Cost$/, 'Resonance Cost') } : r);

/** The most Resonance Energy a Resonator holds: their (largest) Liberation cost; 0 for Lucilla and Phrolova (their text says so). */
export function maxEnergyOf(c: Character) {
  return Math.max(0, ...c.skills.filter((s) => s.kind === 'Liberation').flatMap((s) => s.rows).map(costLabel).filter((r) => /Resonance Cost$/.test(r.label)).map((r) => num(r.values.at(-1))));
}

/** Walk a rotation: resolve presses, switches, Concerto, Energy and timed buffs, and sum the damage. */
export function simulate(rotation: Pick<Rotation, 'steps' | 'freezeLiberation' | 'fullConcerto' | 'emptyEnergy'>, builds: Record<number, Build | undefined>, data: GameData): SimResult {
  const machine = (id: number): Machine => machineFor(id, data, builds[id]?.sequence ?? 0, builds[id]?.conditions);
  const states = new Map<number, MachineState>();
  const state = (id: number) => states.get(id) ?? machine(id).initial();

  const rules = new Map<number, Map<string, { rule: TimedRule; owner: number; effect: Effect }>>();
  const rulesFor = (b: Build) => {
    if (!rules.has(b.characterId)) {
      const m = new Map<string, { rule: TimedRule; owner: number; effect: Effect }>();
      // only the Resonance Mode the build has picked (Lucilla: Glacio Chafe or Echo)
      for (const e of collectEffects(b, data).filter((x) => inMode(x, b.conditions))) {
        const owner = ownerOf(e, b);
        const rule = timedRule(e, characterOf(data, owner), data, b);
        if (rule) m.set(e.id, { rule, owner, effect: e });
      }
      rules.set(b.characterId, m);
    }
    return rules.get(b.characterId)!;
  };

  const events: Event[] = [];
  const isUp = (rule: TimedRule, owner: number, char: number, t: number) => {
    if (rule.whileOn) return rule.whileOn.some((s) => tracker.has(s, t));
    for (let i = events.length - 1; i >= 0; i--) {
      const ev = events[i];
      if ((!rule.anyone && ev.char !== owner) || !rule.on.includes(ev.event) || ev.t > t) continue;
      if (t - ev.t >= rule.seconds) return false;
      if (rule.needs && (ev.tags?.[rule.needs.tag] ?? 0) < rule.needs.min) return false;
      if (rule.incomingOnly) return ev.incoming === char && (ev.leftAt === undefined || ev.leftAt > t);
      return true;
    }
    return false;
  };

  // timed buffs up for a Resonator at time t: id → stacks for stack buffs that count a status on the target, else -1
  type Up = Map<string, number>;
  const upFor = (r: ReturnType<typeof rulesFor>, char: number, t: number): Up => new Map([...r].flatMap(([id, x]): [string, number][] => {
    if (x.rule.stacksOf || x.rule.stack) { const n = x.rule.stacksOf ? tracker.stacks(x.rule.stacksOf, t) : stacksAt(x.rule, x.owner, t); return n > 0 ? [[id, n]] : []; }
    return isUp(x.rule, x.owner, char, t) ? [[id, -1]] : [];
  }));
  const upKey = (up: Up) => [...up].map(([k, v]) => `${k}:${v}`).sort().join(',');
  /** a timed buff's level: off when it isn't up, its stacks on the target, or its own level */
  const timedLevel = (r: ReturnType<typeof rulesFor>, up: Up, a: ActiveEffect) => (!r.has(a.effect.id) ? undefined : !up.has(a.effect.id) ? 0 : up.get(a.effect.id)! >= 0 ? up.get(a.effect.id)! : a.level);

  /** Stacks of a counted stack buff at time t, from its events so far (one gain per move). */
  const stacksAt = (rule: TimedRule, owner: number, t: number) => {
    const st = rule.stack!;
    let n = 0, last = -Infinity, gained = -Infinity;
    const times: number[] = [];
    for (const ev of events) {
      if (ev.t > t) break;
      if ((!rule.anyone && ev.char !== owner) || !rule.on.includes(ev.event)) continue;
      if (ev.t - gained < Math.max(st.cooldown, 1e-9)) continue;
      gained = ev.t;
      if (st.each) { for (let k = 0; k < st.gain; k++) times.push(ev.t); continue; }
      if (ev.t - last >= rule.seconds) n = 0;
      n = Math.min(st.max, n + st.gain);
      last = ev.t;
    }
    return st.each ? Math.min(st.max, times.filter((x) => t - x < rule.seconds).length) : t - last < rule.seconds ? n : 0;
  };

  const cache = new Map<string, number>();
  const rowDamage = (b: Build, ref: RowRef, up: Up, levels?: Record<string, number>) => {
    const key = `${b.characterId}|${ref.skillKind}|${ref.row}|${ref.bonus?.times ?? 0}|${ref.times ?? 1}|${upKey(up)}|${JSON.stringify(levels ?? {})}`;
    if (!cache.has(key)) {
      const r = rulesFor(b);
      // stacks the move sets itself (only for effects that are on), then timed buffs
      const level = (a: ActiveEffect) => (levels && a.effect.id in levels && a.level > 0 ? levels[a.effect.id] : timedLevel(r, up, a));
      const { hits } = computeDamage(b, data, { noBreakdown: true, only: { skillKind: ref.skillKind, row: ref.row }, level, echo: ref.skillKind === 'Echo' });
      let value = hits.reduce((s, h) => s + h.avg * h.count, 0);
      if (ref.bonus && hits.length) {
        // extra multiplier on the same hit: scale by (row % + bonus % × times) / row %
        const lv = hits[0].level;
        const base = hits.reduce((s, h) => s + h.term.pct[lv - 1] * h.count, 0);
        const bonusRow = hits[0].skill.rows.find((x) => x.label === ref.bonus!.row);
        const extra = num(bonusRow?.values[lv - 1]) * ref.bonus.times;
        if (base > 0) value *= (base + extra) / base;
      }
      cache.set(key, value * (ref.times ?? 1));
    }
    return cache.get(key)!;
  };
  // which buffs count for a move: on (level > 0 after timing) and reaching at least one of its hits
  const usedCache = new Map<string, string[]>();
  const used = (b: Build, move: Move, up: Up) => {
    const key = `${b.characterId}|${move.rows.map((r) => `${r.skillKind}:${r.row}`).join(';')}|${upKey(up)}`;
    if (!usedCache.has(key)) {
      const c = characterOf(data, b.characterId)!;
      const echo = echoSkill(b, data);
      const rowOf = (ref: RowRef) => (ref.skillKind === 'Echo' ? echo?.rows[0] : skillOfRow(c, ref)?.rows.find((r) => r.label === ref.row));
      const ctx: HitContext[] = move.rows.flatMap((ref) => (rowOf(ref)?.hits ?? [])
        .map((h) => ({ skillKind: ref.skillKind, row: ref.row, element: h.element, dmgType: h.dmgType })));
      const r = rulesFor(b);
      const names = resolveEffects(collectEffects(b, data), b.conditions)
        .filter((a) => !r.has(a.effect.id) && a.level > 0)
        .filter((a) => !a.effect.appliesTo || ctx.some((h) => matches(a.effect.appliesTo, h)))
        .map((a) => short(a.effect));
      usedCache.set(key, [...new Set(names)]);
    }
    return usedCache.get(key)!;
  };
  const erOf = new Map<number, number>();
  const er = (b: Build) => {
    if (!erOf.has(b.characterId)) erOf.set(b.characterId, computeDamage(b, data, { noBreakdown: true, only: { skillKind: 'Outro', row: '' } }).stats.sheet.energyRegen / 100 || 1);
    return erOf.get(b.characterId)!;
  };

  // Concerto and Energy per Resonator
  const concerto = new Map<number, number>();
  const energy = new Map<number, number>();
  const maxE = (id: number) => maxEnergyOf(characterOf(data, id)!);
  const conc = (id: number) => concerto.get(id) ?? (rotation.fullConcerto ? 100 : 0);
  const ener = (id: number) => energy.get(id) ?? (rotation.emptyEnergy ? 0 : maxE(id));

  const tracker = statusTracker(Object.keys(builds).map(Number), builds, data);
  // Negative Status hits: the applier's build and the buffs up for them at that time
  const statusCache = new Map<string, number>();
  const statusValue = (h: StatusHit, at: number) => {
    const b = builds[h.by];
    if (!b) return 0;
    const r = rulesFor(b);
    const up = upFor(r, h.by, at);
    const key = `${h.by}|${h.status}|${h.pct}|${h.amplify}|${upKey(up)}`;
    if (!statusCache.has(key)) {
      statusCache.set(key, statusDamage(b, data, h.status, h.pct, { amplify: h.amplify, level: (a) => timedLevel(r, up, a) }));
    }
    return statusCache.get(key)!;
  };
  const statusHits = (list: StatusHit[], at: number): SimHit[] => list.map((h) => {
    const value = statusValue(h, at);
    byChar[h.by] = (byChar[h.by] ?? 0) + value;
    return { row: { skillKind: 'Forte', row: h.snowRust ? SNOW_RUST_BITE : statusRow(h.status) }, value, status: h.status, by: h.by };
  });
  const weaponCd = new Map<string, number>();
  const moves: SimMove[] = [];
  const snapshots: Map<number, MachineState>[] = [];
  const energySnaps: Map<number, number>[] = [];
  const swaps: Record<number, 'intro' | 'quick'> = {};
  let t = 0;
  let onField: number | undefined;
  const byChar: Record<number, number> = {};

  // Concerto of swap-cancelled moves, added after that Resonator's Outro
  const late = new Map<number, number>();
  const perform = (step: number, char: number, pressed: Move, via: SimMove['via'], seconds: number, warn: string[] = [], cancelled = false) => {
    const b = builds[char];
    // the Echo button hits with the build's main echo
    const echo = b && pressed.timing === 'echo' && !pressed.rows.length ? echoSkill(b, data) : undefined;
    const move: Move = echo ? { ...pressed, rows: [{ skillKind: 'Echo', row: ECHO_ROW }], label: `Echo Skill - ${echo.name}` } : pressed;
    const c = characterOf(data, char)!;
    const hits: SimHit[] = [];
    const buffs: string[] = [];
    let always: string[] = [];
    if (b) {
      const r = rulesFor(b);
      const up = upFor(r, char, t);
      for (const [id, n] of up) buffs.push(`${short(r.get(id)!.effect)}${n >= 0 ? ` ×${n}` : ''}`);
      for (const row of move.rows) hits.push({ row, value: rowDamage(b, row, up, move.levels) });
      if (move.rows.length) always = used(b, move, up);
    } else warn.push(`${c.name} has no build yet`);
    if (move.warn) warn.push(move.warn);
    const res = moveResources(c, move, echo ? [echo] : []);
    let e = ener(char);
    if (res.cost) {
      if (e + 1e-6 < res.cost) warn.push(`Not enough Resonance Energy (${Math.floor(e)} / ${res.cost})`);
      e = Math.max(0, e - res.cost);
    }
    e = Math.min(maxE(char), e + res.energy * (b ? er(b) : 1));
    energy.set(char, e);
    // off-field Resonators get 50% of the Energy the on-field hits generate (the base amount, not the attacker's
    // Energy Regen), times their own Energy Regen (wiki: Energy Regen; checked on toa_3, see the test)
    if (res.shared) for (const id of Object.keys(builds).map(Number)) {
      const mate = builds[id];
      if (id === char || !mate) continue;
      energy.set(id, Math.min(maxE(id), ener(id) + res.shared * OFF_FIELD_ENERGY * er(mate)));
    }
    // weapon passives that restore Concerto on an action (Variation: Resonance Skill +16 at R5)
    let fromWeapon = 0;
    if (b && move.kind !== 'Outro') {
      weaponConcerto(b.weapon, data).forEach((w, k) => {
        const key = `${char}|${k}`;
        if (!move.events.includes(w.on) || t - (weaponCd.get(key) ?? -Infinity) < w.cooldown) return;
        weaponCd.set(key, t);
        fromWeapon += w.amount;
      });
    }
    // swap-cancelled: what the cast gives counts now (it decides the Outro); the hits' Concerto comes after the Outro
    if (move.spendConcerto) {
      if (conc(char) + 1e-6 < move.spendConcerto) warn.push(`Not enough Concerto (${Math.floor(conc(char))} / ${move.spendConcerto})`);
      concerto.set(char, Math.max(0, conc(char) - move.spendConcerto));
    }
    if (cancelled) { concerto.set(char, Math.min(100, conc(char) + res.concerto - res.onHit + fromWeapon)); late.set(char, (late.get(char) ?? 0) + res.onHit); }
    else concerto.set(char, move.kind === 'Outro' ? 0 : Math.min(100, conc(char) + res.concerto + fromWeapon));
    const own = hits.reduce((s, h) => s + h.value, 0);
    byChar[char] = (byChar[char] ?? 0) + own;
    // Negative Statuses on the target: ticks due by now, and what this move inflicts (counted for whoever applied them)
    const st = tracker.step({ t, char, onField: char, move, events });
    for (const a of st.applied) events.push({ char: a.by, event: `inflict:${a.s}`, t });
    // hits, and hits on a target with a status (after this move's own inflictions)
    if (move.rows.length) {
      const marks = (['Unseen Snare', ...STATUS_NAMES] as const).filter((s) => tracker.has(s, t));
      events.push({ char, event: 'hit', t }, ...marks.map((s) => ({ char, event: `hit:${s}` as const, t })));
      if (marks.some((s) => s !== 'Unseen Snare')) events.push({ char, event: 'hit:any', t });
    }
    const sh = statusHits(st.hits, t);
    // Tune hits a teammate deals (Tune Rupture responses, Aemeath's Duet instances): theirs, with their buffs now
    for (const x of st.tune) {
      const mate = builds[x.by];
      if (!mate) continue;
      const row = ref(x.line, x.times ? { times: x.times } : {});
      const value = rowDamage(mate, row, upFor(rulesFor(mate), x.by, t), x.levels);
      byChar[x.by] = (byChar[x.by] ?? 0) + value;
      sh.push({ row, value, by: x.by });
    }
    hits.push(...sh);
    const damage = own + sh.reduce((s, h) => s + h.value, 0);
    moves.push({ step, char, move, via, t, seconds, damage, hits, buffs: [...new Set(buffs)], always, concerto: conc(char), energy: e, maxEnergy: maxE(char), warn, ...(st.info ? { chafe: st.info } : {}) });
    for (const ev of move.events) if (ev !== 'outro') events.push({ char, event: ev, t, tags: move.tags });
    t += seconds;
  };
  const timeOf = (char: number, move: Move, override?: number) =>
    override ?? actionTime(characterOf(data, char)!.name, move, rotation.freezeLiberation).seconds;

  rotation.steps.forEach((s, i) => {
    if (onField !== undefined && onField !== s.char) {
      const out = onField;
      for (const ev of events) if (ev.incoming === out && ev.leftAt === undefined) ev.leftAt = t;
      states.set(out, machine(out).swappedOut(state(out)));
      const full = conc(out) >= 100 - 1e-6;
      // Unison: the switch triggers Outro + Intro without full Concerto and only Unison is consumed
      const unison = !!state(out).res?.unison;
      const mode = s.swap === 'intro' || s.swap === 'quick' ? s.swap : full || unison ? 'intro' : 'quick';
      swaps[i] = mode;
      if (mode === 'intro') {
        const warn = full || unison ? [] : [`${characterOf(data, out)!.name}'s Concerto isn't full (${Math.floor(conc(out))}/100)`];
        const kept = conc(out);
        const o = machine(out).press(state(out), 'outro');
        states.set(out, unison ? { ...o.state, res: { ...o.state.res, unison: 0 } } : o.state);
        events.push({ char: out, event: 'outro', t, incoming: s.char, tags: o.move.tags });
        perform(i, out, o.move, 'swap', 0, warn);
        if (unison) concerto.set(out, kept);
        if (late.has(out)) { concerto.set(out, Math.min(100, (unison ? kept : 0) + late.get(out)!)); late.delete(out); }
        if (unison) moves[moves.length - 1].concerto = conc(out);
        const intro = machine(s.char).press(state(s.char), 'intro', unison ? UNISON_RESPONSE : undefined);
        states.set(s.char, intro.state);
        perform(i, s.char, intro.move, 'swap', timeOf(s.char, intro.move));
      }
    }
    onField = s.char;
    const { move, state: next } = machine(s.char).press(state(s.char), s.button, s.option);
    states.set(s.char, next);
    const following = rotation.steps[i + 1];
    const cancelled = !!s.cancel && !!following && following.char !== s.char;
    perform(i, s.char, move, 'press', cancelled ? 0 : timeOf(s.char, move, s.seconds), s.cancel && !cancelled ? ['Swap cancel only works right before switching Resonators'] : [], cancelled);
    snapshots.push(new Map(states));
    energySnaps.push(new Map(Object.keys(builds).map((id) => [Number(id), ener(Number(id))])));
  });
  // ticks that land before the rotation ends
  const tail = statusHits(tracker.advance(t), t);
  const lastMove = moves.at(-1);
  if (tail.length && lastMove) { lastMove.hits.push(...tail); lastMove.damage += tail.reduce((s, h) => s + h.value, 0); }

  // buff lanes: when each timed buff was up (one per buff; the same buff seen from several builds shares it)
  const lanes = new Map<string, BuffLane>();
  for (const [char, m] of rules) {
    for (const { rule, owner, effect } of m.values()) {
      const key = `${owner}|${short(effect)}`;
      const lane = lanes.get(key) ?? { key, owner, label: short(effect), rule, intervals: [] };
      // while the target has a status: the moves it counted for
      const onTarget = rule.whileOn || rule.stacksOf || rule.stack;
      if (onTarget) for (const m of moves) if (m.char === char && m.buffs.some((x) => x === lane.label || x.startsWith(`${lane.label} ×`))) lane.intervals.push([m.t, m.t + m.seconds]);
      for (const ev of onTarget ? [] : events) {
        if ((!rule.anyone && ev.char !== owner) || !rule.on.includes(ev.event)) continue;
        if (rule.incomingOnly && ev.incoming !== char) continue;
        if (rule.needs && (ev.tags?.[rule.needs.tag] ?? 0) < rule.needs.min) continue;
        const end = Math.min(ev.t + rule.seconds, rule.incomingOnly && ev.leftAt !== undefined ? ev.leftAt : Infinity, Math.max(t, ev.t));
        if (end > ev.t) lane.intervals.push([ev.t, end]);
      }
      lanes.set(key, lane);
    }
  }
  for (const l of lanes.values()) l.intervals = merge(l.intervals);

  const total = moves.reduce((s, m) => s + m.damage, 0);
  return { moves, total, time: t, dps: t > 0 ? total / t : 0, byChar, lanes: [...lanes.values()].filter((l) => l.intervals.length), states: snapshots, energies: energySnaps, swaps };
}

function merge(list: [number, number][]): [number, number][] {
  const s = [...list].sort((a, b) => a[0] - b[0]);
  const out: [number, number][] = [];
  for (const [a, b] of s) {
    const last = out[out.length - 1];
    if (last && a <= last[1]) last[1] = Math.max(last[1], b);
    else out.push([a, b]);
  }
  return out;
}
