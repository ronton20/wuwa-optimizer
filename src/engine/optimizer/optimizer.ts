import type { GameData, StatKey } from '../../data/types';
import { computeDamage } from '../damage/damage';
import { mainEchoEffects } from '../effects/echoes';
import { simulate, type Rotation } from '../rotation/sim';
import type { Build, EchoPiece } from '../types';

/**
 * Build optimizer for one Resonator: tries weapons, sets, the main echo and main-stat combinations, keeping the
 * player's substats on their slots. What a build is worth is `value` (the team's rotation DPS: `teamValue`).
 *
 * Layout is always 4-3-3-1-1. Sets are either one 5-piece set, or a 3-piece set (main echo + both 3-costs)
 * with a 2-piece set on the 1-costs.
 */

export interface OptimizeOptions {
  /** which weapons to try */
  weapons: 'all' | 'five' | 'mine';
  /** rank assumed for weapons other than the equipped one (the equipped one keeps its rank) */
  otherRank: number;
  /** which sets to try */
  sets: 'all' | 'mine';
  /** finalists that get the full main-stat search */
  finalists?: number;
}

/** Main stat per slot, in slot order (cost 4, 3, 3, 1, 1). */
export type Mains = [StatKey, StatKey, StatKey, StatKey, StatKey];

export interface Candidate {
  weapon: { id: number; rank: number };
  /** set on the 3 big slots (main + both 3-costs) and on the 2 small slots; equal for a 5-piece set */
  sets: [number, number];
  mainEchoId: number;
  mains: Mains;
  value: number;
  /** other 2-piece sets for the small slots that give the same result */
  alsoSets?: number[];
  /** other main echoes that give the same result */
  alsoEchoes?: number[];
}

export interface OptimizeResult { current: number; best: Candidate[]; evaluated: number }

const COSTS = [4, 3, 3, 1, 1] as const;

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
  const er = (b: Build) => computeDamage(b, data, { noBreakdown: true, only: { skillKind: 'Outro', row: '' } }).stats.sheet.energyRegen;
  return (b: Build) => {
    const swapped = Object.fromEntries(Object.entries(builds).map(([id, x]) => [id, Number(id) === b.characterId ? b : {
      // a linked teammate with no saved build of theirs yet follows the new one too (as it will once applied)
      ...x, team: x.team?.map((t) => (t?.characterId === b.characterId && t.linked ? { ...t, build: { ...(t.build ?? { ...b, team: undefined }), weapon: b.weapon, echoes: b.echoes } } : t)),
    }]));
    const dps = simulate(rotation, swapped, data).dps;
    // a build that can't repeat the rotation (runs out of Energy where the current build doesn't) is worth nothing;
    // only less Energy Regen can do that
    if (er(b) >= er(builds[b.characterId])) return dps;
    if (!before.has(b.characterId)) before.set(b.characterId, short(builds, b.characterId));
    return short(swapped, b.characterId) > before.get(b.characterId)! ? 0 : dps;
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

/** Every main-stat combination; the two 3-costs (and the two 1-costs) are interchangeable, so only unordered pairs. */
function allMains(choices: Record<4 | 3 | 1, StatKey[]>): Mains[] {
  const pairs = (xs: StatKey[]) => xs.flatMap((a, i) => xs.slice(i).map((b) => [a, b] as const));
  const out: Mains[] = [];
  for (const a of choices[4]) for (const [b, c] of pairs(choices[3])) for (const [d, e] of pairs(choices[1])) out.push([a, b, c, d, e]);
  return out;
}

const echoName = (data: GameData, id: number) => data.echoes.find((e) => e.id === id)!.name.replace(/^Phantom:\s*/, '');

/** Same echo under another id or spelling ("Nightmare Crownless" / "Nightmare: Crownless", skins): one set piece in game. */
const sameEcho = (name: string) => name.replace(/^Phantom:\s*/, '').replace(/:/g, '').toLowerCase();

/** Echoes of a cost in a set, one per distinct echo, the player's own first so applying keeps them where possible. */
function echoesOf(data: GameData, setId: number, cost: number, prefer: number[]): number[] {
  const all = data.echoes.filter((e) => e.cost === cost && e.sets.includes(setId) && !/^Phantom/.test(e.name));
  const ordered = [...all.filter((e) => prefer.includes(e.id)), ...all.filter((e) => !prefer.includes(e.id))];
  const seen = new Set<string>();
  return ordered.filter((e) => { const k = sameEcho(e.name); if (seen.has(k)) return false; seen.add(k); return true; }).map((e) => e.id);
}

/** Builds the 5 echo pieces for a candidate, keeping each slot's substats. */
export function piecesFor(build: Build, data: GameData, c: Omit<Candidate, 'value'>): (EchoPiece | null)[] {
  const own = build.echoes.map((p) => p?.echoId ?? 0);
  const nameOf = (id: number) => sameEcho(data.echoes.find((e) => e.id === id)!.name);
  const used = new Set<string>([nameOf(c.mainEchoId)]);
  return COSTS.map((cost, slot) => {
    const setId = slot < 3 ? c.sets[0] : c.sets[1];
    let echoId = c.mainEchoId;
    if (slot > 0) {
      const options = echoesOf(data, setId, cost, own);
      echoId = options.find((id) => !used.has(nameOf(id))) ?? options[0];
      used.add(nameOf(echoId));
    }
    const main = data.echoStats.main[String(cost) as '1' | '3' | '4'].find((m) => m.stat === c.mains[slot])!;
    return { echoId, setId, main: { stat: main.stat, value: main.value }, subs: build.echoes[slot]?.subs ?? [] };
  });
}

export function applyCandidate(build: Build, data: GameData, c: Omit<Candidate, 'value'>): Build {
  return { ...build, weapon: c.weapon, echoes: piecesFor(build, data, c) };
}

/** Set layouts to try: every 5-piece set, and every 3-piece set with each 2-piece set. */
function layouts(data: GameData, opts: OptimizeOptions, build: Build): [number, number][] {
  const pieces = (id: number) => data.sonatas.find((s) => s.id === id)!.effects.map((e) => e.pieces);
  const five = data.sonatas.filter((s) => pieces(s.id).includes(5)).map((s) => s.id);
  const three = data.sonatas.filter((s) => pieces(s.id).includes(3)).map((s) => s.id);
  if (opts.sets === 'mine') {
    const ids = build.echoes.map((p) => p?.setId).filter((x): x is number => x !== undefined);
    const top = [...new Set(ids)].sort((a, b) => ids.filter((x) => x === b).length - ids.filter((x) => x === a).length);
    const main = top[0];
    if (main === undefined) return five.map((s) => [s, s]);
    return three.includes(main) ? five.filter((s) => s !== main).map((s) => [main, s] as [number, number]) : [[main, main]];
  }
  return [...five.map((s) => [s, s] as [number, number]), ...three.flatMap((t) => five.map((s) => [t, s] as [number, number]))];
}

/** Main echoes to try for a set: one per distinct passive (echoes without one are interchangeable). */
function mainEchoes(data: GameData, setId: number, characterId: number, own?: number): number[] {
  const c = data.characters.find((x) => x.id === characterId)!;
  const list = echoesOf(data, setId, 4, own ? [own] : []);
  const seen = new Set<string>();
  return list.filter((id) => {
    const key = JSON.stringify(mainEchoEffects(echoName(data, id), c).map((e) => [e.mods, e.appliesTo?.dmgTypes, e.condition?.label]));
    if (seen.has(key)) return false;
    seen.add(key);
    return true;
  });
}

function weaponsToTry(data: GameData, build: Build, opts: OptimizeOptions): { id: number; rank: number }[] {
  const c = data.characters.find((x) => x.id === build.characterId)!;
  if (opts.weapons === 'mine') return [build.weapon];
  const list = data.weapons.filter((w) => w.type === c.weaponType && (opts.weapons === 'all' ? w.rarity >= 4 : w.rarity === 5));
  // weapons whose passive can't touch damage (Concerto Energy only) still differ by base ATK + substat, so they stay in
  return list.map((w) => (w.id === build.weapon.id ? build.weapon : { id: w.id, rank: opts.otherRank }));
}

/**
 * Runs the search. `onProgress(done, total)` is called now and then (the worker forwards it to the UI).
 * Returns the best candidates, best first, with no two sharing weapon + sets + main echo.
 *
 * Staged, since one rotation takes milliseconds: main stats for the current gear, then each weapon and each set
 * layout on their own, then the `keep` best weapons × the `keep` best layouts × their main echoes, then the full
 * main-stat search for the finalists.
 */
export function optimize(build: Build, data: GameData, opts: OptimizeOptions, value: (b: Build) => number, onProgress?: (done: number, total: number) => void): OptimizeResult {
  const c = data.characters.find((x) => x.id === build.characterId)!;
  const current = value(build);
  const mainsList = allMains(mainChoices(data, build, value, current));
  let evaluated = 0;
  const score = (cand: Omit<Candidate, 'value'>): Candidate => { evaluated++; return { ...cand, value: value(applyCandidate(build, data, cand)) }; };

  const ownMain = build.echoes[0]?.echoId;
  const ownSets = layouts(data, { ...opts, sets: 'mine' }, build)[0] ?? [build.echoes[0]?.setId ?? 0, build.echoes[0]?.setId ?? 0];
  const weapons = weaponsToTry(data, build, opts);
  const sets = layouts(data, opts, build);
  const finalists = opts.finalists ?? 8;
  const keep = 6;
  const echoesFor = (s: [number, number]) => mainEchoes(data, s[0], c.id, ownMain);
  const total = mainsList.length + weapons.length + sets.reduce((a, s) => a + echoesFor(s).length, 0) + keep * keep * 2 + finalists * mainsList.length;
  const progress = () => onProgress?.(evaluated, total);
  const best = (list: Candidate[], n: number) => [...list].sort((a, b) => b.value - a.value).slice(0, n);

  // 1. best mains for the current weapon / sets / main echo
  const start = { weapon: build.weapon, sets: ownSets as [number, number], mainEchoId: ownMain ?? echoesFor(ownSets as [number, number])[0] };
  const mains = best(mainsList.map((m) => score({ ...start, mains: m })), 1)[0].mains;
  progress();

  // 2. weapons and set layouts on their own, then the best of each together with every main echo of the set
  const topWeapons = best(weapons.map((weapon) => score({ ...start, weapon, mains })), keep).map((x) => x.weapon);
  progress();
  // each layout with its best main echo: one weak echo mustn't hide a set
  const topSets = best(sets.map((s) => best(echoesFor(s).map((mainEchoId) => score({ ...start, sets: s, mainEchoId, mains })), 1)[0]), keep).map((x) => x.sets);
  progress();
  const coarse: Candidate[] = [];
  for (const weapon of topWeapons) for (const s of topSets) for (const mainEchoId of echoesFor(s)) coarse.push(score({ weapon, sets: s, mainEchoId, mains }));
  progress();

  // 3. full main-stat search for the finalists
  const found: Candidate[] = [];
  for (const f of best(coarse, finalists)) {
    found.push(best([f, ...mainsList.map((m) => score({ ...f, mains: m }))], 1)[0]);
    progress();
  }
  found.sort((a, b) => b.value - a.value);

  // results that only differ by an equivalent 2-piece set are one result
  const merged: Candidate[] = [];
  const same = (a: Candidate, b: Candidate) => a.weapon.id === b.weapon.id && a.mains.join() === b.mains.join() && Math.abs(a.value - b.value) <= a.value * 1e-6;
  for (const b of found) {
    const twinSet = merged.find((m) => same(m, b) && m.mainEchoId === b.mainEchoId && m.sets[0] === b.sets[0] && m.sets[0] !== m.sets[1]);
    const twinEcho = merged.find((m) => same(m, b) && m.sets.join() === b.sets.join());
    if (twinSet) (twinSet.alsoSets ??= []).push(b.sets[1]);
    else if (twinEcho) (twinEcho.alsoEchoes ??= []).push(b.mainEchoId);
    else merged.push({ ...b });
  }
  onProgress?.(total, total);
  return { current, best: merged, evaluated };
}
