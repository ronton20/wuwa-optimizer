import type { GameData, StatKey } from '../../data/types';
import { computeDamage } from '../damage/damage';
import { mainEchoEffects } from '../effects/echoes';
import { simulate, type Rotation } from '../rotation/sim';
import type { Build, EchoPiece } from '../types';

/**
 * Build optimizer for one Resonator: tries weapons, sonata sets, the main echo (any cost), echo cost layouts and
 * main stats, keeping the player's substats on their slots. What a build is worth is `value` (the team's rotation
 * DPS: `teamValue`).
 *
 * Cost layouts: 4-3-3-1-1, 4-4-1-1-1, 3-3-3-1-1, with the main echo (slot 0) in any of their costs. Sets: one
 * 5-piece set, a 3-piece set + a 2-piece set, or two 2-piece sets with the main echo as a 1-piece of its own.
 */

export interface OptimizeOptions {
  /** which weapons to try */
  weapons: 'all' | 'five' | 'mine';
  /** rank assumed for 5★ / 4★ weapons other than the equipped one (the equipped one keeps its rank) */
  rank5: number;
  rank4: number;
  /** which sets to try */
  sets: 'all' | 'mine';
  /** finalists that get the full cost layout × main-stat search */
  finalists?: number;
}

/** A set in a build and how many pieces of it count: 5; 3 + 2; or 2 + 2 (the main echo then counts for neither). */
export interface SetPick { id: number; n: number }

export interface Candidate {
  weapon: { id: number; rank: number };
  /** echo cost per slot; slot 0 is the main echo */
  costs: number[];
  sets: SetPick[];
  mainEchoId: number;
  /** main stat per slot */
  mains: StatKey[];
  value: number;
  /** other main echoes that give the same result */
  alsoEchoes?: number[];
}

export interface OptimizeResult { current: number; best: Candidate[]; evaluated: number }

/** Cost layouts within the 12-cost limit worth a main-stat slot each. */
const SHAPES = [[4, 3, 3, 1, 1], [4, 4, 1, 1, 1], [3, 3, 3, 1, 1]];
/** The layouts with a main echo of this cost, the main echo first. */
const shapesFor = (main: number) => SHAPES.filter((s) => s.includes(main)).map((s) => { const r = [...s]; r.splice(r.indexOf(main), 1); return [main, ...r]; });

/**
 * A team's rotation DPS with one member's gear swapped: `builds` are the members as the rotation sees them
 * (`teamBuild`); linked teammates who follow that member's build get the new weapon and echoes too.
 */
export function teamValue(rotation: Pick<Rotation, 'steps' | 'freezeLiberation' | 'fullConcerto' | 'emptyEnergy'>, builds: Record<number, Build>, data: GameData) {
  // the rotation played twice in a row: the second pass starts with the Energy the first one left
  const loop = { ...rotation, steps: [...rotation.steps, ...rotation.steps] };
  const short = (bs: Record<number, Build>, id: number) => simulate(loop, bs, data).moves
    .filter((m) => m.step >= rotation.steps.length && m.char === id && m.warn.some((w) => w.startsWith('Not enough Resonance Energy'))).length;
  const before = new Map<number, number>();
  const shortOf = new Map<string, number>();
  const er = (b: Build) => computeDamage(b, data, { noBreakdown: true, only: { skillKind: 'Outro', row: '' } }).stats.sheet.energyRegen;
  return (b: Build) => {
    const swapped = Object.fromEntries(Object.entries(builds).map(([id, x]) => [id, Number(id) === b.characterId ? b : {
      // a linked teammate with no saved build of theirs yet follows the new one too (as it will once applied)
      ...x, team: x.team?.map((t) => (t?.characterId === b.characterId && t.linked ? { ...t, build: { ...(t.build ?? { ...b, team: undefined }), weapon: b.weapon, echoes: b.echoes } } : t)),
    }]));
    const dps = simulate(rotation, swapped, data).dps;
    // a build that can't repeat the rotation (runs out of Energy where the current build doesn't) is worth nothing;
    // only less Energy Regen can do that
    const mine = er(b);
    if (mine >= er(builds[b.characterId])) return dps;
    if (!before.has(b.characterId)) before.set(b.characterId, short(builds, b.characterId));
    // the Energy a member has depends on their Energy Regen, weapon (Concerto: Outro or not) and main echo (Echo Skill)
    const key = `${b.characterId}|${mine.toFixed(2)}|${b.weapon.id}.${b.weapon.rank}|${b.echoes[0]?.echoId}`;
    if (!shortOf.has(key)) shortOf.set(key, short(swapped, b.characterId));
    return shortOf.get(key)! > before.get(b.characterId)! ? 0 : dps;
  };
}

/** Main-stat choices worth trying for each cost: the ones that add anything to `value` (+10 of the stat, probed once). */
function mainChoices(data: GameData, build: Build, value: (b: Build) => number, base: number): Record<4 | 3 | 1, StatKey[]> {
  const gain = new Map<StatKey, boolean>();
  const helps = (s: StatKey) => {
    if (!gain.has(s)) gain.set(s, value({ ...build, extra: [...(build.extra ?? []), { id: 'probe', group: 'team', source: 'probe', text: '', mods: [{ key: s, value: 10 }] }] }) > base * (1 + 1e-9));
    return gain.get(s)!;
  };
  const of = (cost: '4' | '3' | '1') => { const all = data.echoStats.main[cost].map((m) => m.stat); const ok = all.filter(helps); return ok.length ? ok : all.slice(0, 1); };
  return { 4: of('4'), 3: of('3'), 1: of('1') };
}

/** Every main-stat combination for a cost layout; slots of the same cost are interchangeable, so one multiset per cost. */
function mainsFor(costs: number[], choices: Record<4 | 3 | 1, StatKey[]>): StatKey[][] {
  const multisets = (xs: StatKey[], k: number): StatKey[][] => (k === 0 ? [[]] : xs.flatMap((x, i) => multisets(xs.slice(i), k - 1).map((r) => [x, ...r])));
  let out: StatKey[][] = [[]];
  for (const cost of [...new Set(costs)]) {
    const slots = costs.flatMap((x, i) => (x === cost ? [i] : []));
    const picks = multisets(choices[cost as 4 | 3 | 1], slots.length);
    out = out.flatMap((m) => picks.map((p) => { const n = [...m]; slots.forEach((slot, j) => { n[slot] = p[j]; }); return n; }));
  }
  return out;
}

/** The same main stats moved onto another cost layout: each slot keeps a stat of its cost from `from` where it can. */
function remap(from: { costs: number[]; mains: StatKey[] }, costs: number[], choices: Record<4 | 3 | 1, StatKey[]>): StatKey[] {
  const left = from.costs.map((c, i) => [c, from.mains[i]] as const);
  return costs.map((c) => { const i = left.findIndex(([x]) => x === c); return i >= 0 ? left.splice(i, 1)[0][1] : choices[c as 4 | 3 | 1][0]; });
}

const echoName = (data: GameData, id: number) => data.echoes.find((e) => e.id === id)!.name.replace(/^Phantom:\s*/, '');
const echoCost = (data: GameData, id: number) => data.echoes.find((e) => e.id === id)!.cost;

/** Same echo under another id or spelling ("Nightmare Crownless" / "Nightmare: Crownless", skins): one set piece in game. */
const sameEcho = (name: string) => name.replace(/^Phantom:\s*/, '').replace(/:/g, '').toLowerCase();

/** Echoes of a cost in a set, one per distinct echo, the player's own first so applying keeps them where possible. */
function echoesOf(data: GameData, setId: number, cost: number, prefer: number[]): number[] {
  const all = data.echoes.filter((e) => e.cost === cost && e.sets.includes(setId) && !/^Phantom/.test(e.name));
  const ordered = [...all.filter((e) => prefer.includes(e.id)), ...all.filter((e) => !prefer.includes(e.id))];
  const seen = new Set<string>();
  return ordered.filter((e) => { const k = sameEcho(e.name); if (seen.has(k)) return false; seen.add(k); return true; }).map((e) => e.id);
}

/** Every way to hand `slots` slots to groups that still need `need[g]` pieces each. */
function assignments(need: number[], slots: number): number[][] {
  if (slots === 0) return need.every((n) => n === 0) ? [[]] : [];
  return need.flatMap((n, g) => (n > 0 ? assignments(need.map((x, i) => (i === g ? x - 1 : x)), slots - 1).map((r) => [g, ...r]) : []));
}

/**
 * The 5 echo pieces for a candidate, keeping each slot's substats: five different echoes, so every set counts in game.
 * Which slots go to which set is whatever the echoes that exist allow. `null` if no echoes fit.
 */
export function piecesFor(build: Build, data: GameData, c: Omit<Candidate, 'value'>): (EchoPiece | null)[] | null {
  const main = data.echoes.find((e) => e.id === c.mainEchoId)!;
  if (main.cost !== c.costs[0]) return null;
  const own = build.echoes.map((p) => p?.echoId ?? 0);
  const nameOf = (id: number) => sameEcho(data.echoes.find((e) => e.id === id)!.name);
  const total = c.sets.reduce((a, x) => a + x.n, 0);
  // the main echo counts for one of the sets (5 / 3 + 2), or stands alone as a 1-piece (2 + 2)
  const homes = total === 5 ? c.sets.map((x, g) => (main.sets.includes(x.id) ? g : -1)).filter((g) => g >= 0) : [-1];
  for (const home of homes) {
    const need = c.sets.map((x, g) => x.n - (g === home ? 1 : 0));
    for (const plan of assignments(need, 4)) {
      const used = new Set([nameOf(main.id)]);
      const ids = plan.map((g, k) => {
        const id = echoesOf(data, c.sets[g].id, c.costs[k + 1], own).find((x) => !used.has(nameOf(x)));
        if (id !== undefined) used.add(nameOf(id));
        return id;
      });
      if (ids.some((id) => id === undefined)) continue;
      const alone = main.sets.find((x) => !c.sets.some((y) => y.id === x)) ?? main.sets[0];
      const setOf = [home >= 0 ? c.sets[home].id : alone, ...plan.map((g) => c.sets[g].id)];
      return [main.id, ...(ids as number[])].map((echoId, slot) => {
        const table = data.echoStats.main[String(c.costs[slot]) as '1' | '3' | '4'];
        const m = table.find((x) => x.stat === c.mains[slot]) ?? table[0];
        return { echoId, setId: setOf[slot], main: { stat: m.stat, value: m.value }, subs: build.echoes[slot]?.subs ?? [] };
      });
    }
  }
  return null;
}

export function applyCandidate(build: Build, data: GameData, c: Omit<Candidate, 'value'>): Build {
  return { ...build, weapon: c.weapon, echoes: piecesFor(build, data, c) ?? build.echoes };
}

const piecesOf = (data: GameData, id: number) => data.sonatas.find((s) => s.id === id)!.effects.map((e) => e.pieces);
/** What a set's 2-piece bonus gives (sets with the same one are interchangeable as a 2-piece). */
const twoPieceKey = (data: GameData, id: number) => {
  const e = data.sonatas.find((s) => s.id === id)!.effects.find((x) => x.pieces === 2);
  return e ? JSON.stringify(e.stats.length ? e.stats : e.description) : `#${id}`;
};
/** Sets whose 2-piece bonus is the same as this one's (shown as alternatives). */
export const sameTwoPiece = (data: GameData, id: number) =>
  data.sonatas.filter((s) => s.id !== id && piecesOf(data, s.id).includes(2) && twoPieceKey(data, s.id) === twoPieceKey(data, id)).map((s) => s.id);

/** The sets a build has (5 / 3 + 2 / 2 + 2), from its distinct echoes; undefined if it's none of those. */
function setsOf(build: Build, data: GameData): SetPick[] | undefined {
  const names = new Map<number, Set<string>>();
  for (const p of build.echoes) if (p) names.set(p.setId, (names.get(p.setId) ?? new Set()).add(sameEcho(echoName(data, p.echoId))));
  const n = [...names].map(([id, x]) => ({ id, n: x.size })).sort((a, b) => b.n - a.n);
  if (n[0]?.n >= 5 && piecesOf(data, n[0].id).includes(5)) return [{ id: n[0].id, n: 5 }];
  if (n[0]?.n >= 3 && n[1]?.n >= 2 && piecesOf(data, n[0].id).includes(3)) return [{ id: n[0].id, n: 3 }, { id: n[1].id, n: 2 }];
  if (n[0]?.n >= 2 && n[1]?.n >= 2) return [{ id: n[0].id, n: 2 }, { id: n[1].id, n: 2 }];
  return undefined;
}

/** Set options to try: every 5-piece set; every 3-piece set with each kind of 2-piece; every pair of 2-pieces. */
function setOptions(data: GameData, opts: OptimizeOptions, build: Build): SetPick[][] {
  const mine = setsOf(build, data);
  if (opts.sets === 'mine' && mine) return [mine];
  const five = data.sonatas.filter((s) => piecesOf(data, s.id).includes(5)).map((s) => s.id);
  const three = data.sonatas.filter((s) => piecesOf(data, s.id).includes(3)).map((s) => s.id);
  // one set per kind of 2-piece bonus; two of the same kind need two different sets
  const twos = [...new Map(data.sonatas.filter((s) => piecesOf(data, s.id).includes(2)).map((s) => [twoPieceKey(data, s.id), s.id])).values()];
  const pairs = twos.flatMap((a, i) => twos.slice(i).flatMap((b) => (a !== b ? [[a, b]] : sameTwoPiece(data, a).slice(0, 1).map((x) => [a, x]))));
  return [
    ...five.map((id) => [{ id, n: 5 }]),
    ...three.flatMap((a) => twos.filter((b) => b !== a).map((b) => [{ id: a, n: 3 }, { id: b, n: 2 }])),
    ...pairs.map(([a, b]) => [{ id: a, n: 2 }, { id: b, n: 2 }]),
  ];
}

/** Main echoes, one per cost and passive (echoes without one are interchangeable), the player's own first. */
function mainEchoPool(data: GameData, characterId: number, own?: number): number[] {
  const c = data.characters.find((x) => x.id === characterId)!;
  const all = data.echoes.filter((e) => !/^Phantom/.test(e.name) && e.sets.length);
  const seen = new Set<string>();
  return [...all.filter((e) => e.id === own), ...all.filter((e) => e.id !== own)].filter((e) => {
    const key = `${e.cost}|${JSON.stringify(mainEchoEffects(echoName(data, e.id), c).map((x) => [x.mods, x.appliesTo?.dmgTypes, x.condition?.label]))}`;
    if (seen.has(key)) return false;
    seen.add(key);
    return true;
  }).map((e) => e.id);
}

function weaponsToTry(data: GameData, build: Build, opts: OptimizeOptions): { id: number; rank: number }[] {
  const c = data.characters.find((x) => x.id === build.characterId)!;
  if (opts.weapons === 'mine') return [build.weapon];
  const list = data.weapons.filter((w) => w.type === c.weaponType && (opts.weapons === 'all' ? w.rarity >= 4 : w.rarity === 5));
  // weapons whose passive can't touch damage (Concerto Energy only) still differ by base ATK + substat, so they stay in
  return list.map((w) => (w.id === build.weapon.id ? build.weapon : { id: w.id, rank: w.rarity === 5 ? opts.rank5 : opts.rank4 }));
}

/**
 * Runs the search. `onProgress(done, total)` is called now and then (the worker forwards it to the UI).
 * Returns the best candidates, best first.
 *
 * Staged, since one rotation takes milliseconds: main stats for the current gear; each weapon, each main echo and
 * each set option on their own; the best weapons × the best set options with their best main echoes; then every
 * cost layout × main-stat combination for the finalists.
 */
export function optimize(build: Build, data: GameData, opts: OptimizeOptions, value: (b: Build) => number, onProgress?: (done: number, total: number) => void): OptimizeResult {
  const c = data.characters.find((x) => x.id === build.characterId)!;
  const current = value(build);
  const choices = mainChoices(data, build, value, current);
  let evaluated = 0;
  const score = (cand: Omit<Candidate, 'value'>): Candidate => {
    const pieces = piecesFor(build, data, cand);
    if (!pieces) return { ...cand, value: -Infinity };
    evaluated++;
    return { ...cand, value: value({ ...build, weapon: cand.weapon, echoes: pieces }) };
  };
  const best = (list: Candidate[], n: number) => list.filter((x) => x.value > -Infinity).sort((a, b) => b.value - a.value).slice(0, n);
  const finalists = opts.finalists ?? 6;
  const keep = 6;
  const weapons = weaponsToTry(data, build, opts);
  const options = setOptions(data, opts, build);
  const ownMain = build.echoes[0]?.echoId;
  const pool = mainEchoPool(data, c.id, ownMain);
  const total = 60 + weapons.length + pool.length + options.length * 2 + keep * keep * 2 + finalists * 120;
  const progress = () => onProgress?.(Math.min(evaluated, total - 1), total);

  // 1. where the build is now: its own sets, main echo and cost layout (else a 4-3-3-1-1 start), best main stats for it
  const ownSets = setsOf(build, data);
  const ownCosts = build.echoes.length === 5 && build.echoes.every(Boolean) ? build.echoes.map((p) => echoCost(data, p!.echoId)) : undefined;
  const firstSets = ownSets ?? options[0];
  const firstMain = ownMain ?? pool.find((id) => firstSets.some((s) => data.echoes.find((e) => e.id === id)!.sets.includes(s.id)))!;
  const firstCosts = ownCosts && ownCosts[0] === echoCost(data, firstMain) ? ownCosts : shapesFor(echoCost(data, firstMain))[0];
  const start0 = { weapon: build.weapon, sets: firstSets, mainEchoId: firstMain, costs: firstCosts };
  const start = best(mainsFor(firstCosts, choices).map((mains) => score({ ...start0, mains })), 1)[0]
    ?? score({ ...start0, costs: shapesFor(echoCost(data, firstMain))[0], mains: remap({ costs: [], mains: [] }, shapesFor(echoCost(data, firstMain))[0], choices) });
  progress();

  // 2. weapons on their own; main echoes on their own (passive and Echo Skill, swapped into the current pieces)
  const topWeapons = best(weapons.map((weapon) => score({ ...start, weapon })), keep).map((x) => x.weapon);
  progress();
  const startPieces = piecesFor(build, data, start);
  const echoRank = new Map(pool.map((id) => {
    if (!startPieces) return [id, 0];
    const cost = echoCost(data, id);
    const m = data.echoStats.main[String(cost) as '1' | '3' | '4'][0];
    evaluated++;
    const main = cost === start.costs[0] ? startPieces[0]!.main : { stat: m.stat, value: m.value };
    return [id, value({ ...build, weapon: start.weapon, echoes: [{ ...startPieces[0]!, echoId: id, main }, ...startPieces.slice(1)] })];
  }));
  progress();
  /** the best two main echoes a set option allows (5 / 3 + 2: from one of its sets; 2 + 2: any) */
  const echoesFor = (sets: SetPick[]) => pool
    .filter((id) => sets.reduce((a, x) => a + x.n, 0) < 5 || data.echoes.find((e) => e.id === id)!.sets.some((s) => sets.some((x) => x.id === s)))
    .sort((a, b) => echoRank.get(b)! - echoRank.get(a)!).slice(0, 2);
  const shaped = (cand: Pick<Candidate, 'weapon' | 'sets' | 'mainEchoId'>) => {
    const costs = shapesFor(echoCost(data, cand.mainEchoId))[0];
    return score({ ...cand, costs, mains: remap(start, costs, choices) });
  };

  // 3. set options, each with its best main echo; then the best weapons × the best options × their main echoes
  const topSets = best(options.flatMap((sets) => best(echoesFor(sets).map((mainEchoId) => shaped({ weapon: start.weapon, sets, mainEchoId })), 1)), keep).map((x) => x.sets);
  progress();
  const coarse: Candidate[] = [start];
  for (const weapon of topWeapons) for (const sets of topSets) for (const mainEchoId of echoesFor(sets)) coarse.push(shaped({ weapon, sets, mainEchoId }));
  progress();

  // 4. every cost layout for the main echo × every main-stat combination, for the finalists
  const found: Candidate[] = [];
  for (const f of best(coarse, finalists)) {
    found.push(best([f, ...shapesFor(echoCost(data, f.mainEchoId)).flatMap((costs) => mainsFor(costs, choices).map((mains) => score({ ...f, costs, mains })))], 1)[0]);
    progress();
  }
  found.sort((a, b) => b.value - a.value);

  // results that only differ by an equivalent main echo are one result
  const merged: Candidate[] = [];
  for (const b of found) {
    const twin = merged.find((m) => m.weapon.id === b.weapon.id && m.mains.join() === b.mains.join() && m.costs.join() === b.costs.join()
      && JSON.stringify(m.sets) === JSON.stringify(b.sets) && Math.abs(m.value - b.value) <= m.value * 1e-6);
    if (!twin) merged.push({ ...b });
    else if (twin.mainEchoId !== b.mainEchoId) (twin.alsoEchoes ??= []).push(b.mainEchoId);
  }
  onProgress?.(total, total);
  return { current, best: merged, evaluated };
}
