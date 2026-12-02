import type { Character, GameData, Sonata } from '../../data/types';
import type { ActiveEffect, Build, Effect, Teammate } from '../types';
import { characterEffects, KITS, TEAM_KITS } from '../resonators';
import { TEAM_ECHOES, TEAM_SETS, TEAM_WEAPONS, echoBaseName } from './teammateGear';
import { mainEchoEffects, sonataEffects } from './echoes';
import { weaponEffects } from './weapons';
import { computeStats } from '../damage/stats';

/** Account-wide upgrades. Passive in game, so the stat screen includes them; a toggle for players who lack them. */
export const ACCOUNT_EFFECTS: Effect[] = [{
  id: 'acct.lahairoi.bike', group: 'self', source: 'Lahai-Roi Bike upgrade', text: 'On-field Resonator Energy Regen +30%',
  condition: { kind: 'toggle', label: 'Bike Energy Regen upgrade unlocked', default: true },
  mods: [{ key: 'energyRegen', value: 30 }],
}];

/** Every effect the build could have, before conditions are applied. */
export function collectEffects(build: Build, data: GameData): Effect[] {
  const c = data.characters.find((x) => x.id === build.characterId)!;
  const w = data.weapons.find((x) => x.id === build.weapon.id);
  const effects: Effect[] = [];

  if (w) effects.push(...weaponEffects(w, build.weapon.rank));

  // sonata counts: one piece per distinct echo per set
  const counts = new Map<Sonata, number>();
  const seen = new Set<string>();
  for (const p of build.echoes) {
    if (!p) continue;
    const key = `${p.setId}:${p.echoId}`;
    if (seen.has(key)) continue;
    seen.add(key);
    const set = data.sonatas.find((s) => s.id === p.setId);
    if (set) counts.set(set, (counts.get(set) ?? 0) + 1);
  }
  effects.push(...sonataEffects(counts));

  const first = build.echoes[0];
  const main = first && data.echoes.find((e) => e.id === first.echoId);
  if (main) effects.push(...mainEchoEffects(main.name, c as Character));

  // inherent skills switched off in the skill tree (tree index 4/5) take their buffs with them
  const offInherents = c.skills.filter((s) => s.kind === 'Inherent' && s.treeIndex && build.nodesOff?.includes(s.treeIndex)).map((s) => s.name);
  effects.push(...characterEffects(c.name, build.sequence).filter((e) => !(e.source.startsWith('Inherent') && offInherents.some((n) => e.source.includes(n)))));
  effects.push(...ACCOUNT_EFFECTS);
  (build.team ?? []).forEach((t, slot) => { if (t && t.characterId !== build.characterId) effects.push(...teammateEffects(t, slot, data, c.name)); });
  effects.push(...(build.extra ?? []));
  return oncePerGear(effects);
}

/**
 * The same gear's buff from two Resonators counts once ("Effects of the same name cannot be stacked"): same weapon /
 * set / echo, stat and trigger; the bigger one stays.
 * shortcut: the one kept is timed from its own wielder only, upgrade to a union of both windows if a rotation needs it.
 */
function oncePerGear(effects: Effect[]): Effect[] {
  const gear = (e: Effect) => e.group === 'weapon' || e.group === 'echo' || /^t\d\.[swe]\./.test(e.id);
  const key = (e: Effect) => `${e.source.replace(/^Teammate \d \([^)]+\) · /, '').replace(/ R\d$/, '')}|${e.mods.map((m) => m.key).join()}|${e.condition?.label ?? ''}`;
  // whose gear it is: mine, or a teammate slot's (one weapon may give the same stat twice; that still counts)
  const owner = (e: Effect) => e.id.match(/^t\d\./)?.[0] ?? '';
  const best = new Map<string, Effect>();
  for (const e of effects.filter(gear)) {
    const b = best.get(key(e));
    if (!b || (owner(b) !== owner(e) && e.mods[0]?.value > b.mods[0]?.value)) best.set(key(e), e);
  }
  return effects.filter((e) => !gear(e) || owner(best.get(key(e))!) === owner(e));
}

/** A teammate's own stat sheet (their gear and own buffs), once per build object. */
const sheets = new WeakMap<Build, Record<string, number>>();
function sheetOf(b: Build, data: GameData) {
  if (!sheets.has(b)) sheets.set(b, computeStats(b, data, resolveEffects(collectEffects({ ...b, team: undefined }, data), b.conditions)).sheet);
  return sheets.get(b)!;
}

/** Everything a teammate gives the on-field Resonator. Ids/keys are prefixed per slot ("t1.", "t2."). */
/** What a teammate brings. A linked teammate's sequence, weapon, main echo and set come from their own build. */
export function teammateView(t: Teammate, data: GameData): Teammate {
  const b = t.build;
  if (!b) return t;
  const main = b.echoes[0] && data.echoes.find((e) => e.id === b.echoes[0]!.echoId)?.name;
  // a set counts once it has the pieces for its biggest bonus (different echoes only, like the game)
  const names = new Map<number, Set<string>>();
  for (const p of b.echoes) {
    if (!p) continue;
    const name = echoBaseName(data.echoes.find((e) => e.id === p.echoId)?.name ?? '');
    names.set(p.setId, (names.get(p.setId) ?? new Set()).add(name));
  }
  const full = data.sonatas.filter((s) => (names.get(s.id)?.size ?? 0) >= Math.max(...s.effects.map((e) => e.pieces)));
  const set = full.find((s) => TEAM_SETS[s.name]) ?? full[0];
  return { ...t, sequence: b.sequence, weapon: b.weapon, mainEcho: main ? echoBaseName(main) : undefined, set: set?.name };
}

export function teammateEffects(given: Teammate, slot: number, data: GameData, onField?: string): Effect[] {
  const t = teammateView(given, data);
  const c = data.characters.find((x) => x.id === t.characterId);
  if (!c) return [];
  const prefix = `t${slot + 1}.`;
  const who = `Teammate ${slot + 1} (${c.name})`;
  const raw: Effect[] = [
    ...(TEAM_KITS[c.name] ?? []).filter((e) => t.sequence >= e.seq && (!e.onlyFor || e.onlyFor === onField)),
    ...(KITS[c.name] ?? []).filter((e) => e.team && t.sequence >= e.seq),
  ];
  const w = t.weapon && data.weapons.find((x) => x.id === t.weapon!.id);
  if (w) raw.push(...(TEAM_WEAPONS[w.name]?.(t.weapon!.rank) ?? []));
  if (t.mainEcho) raw.push(...(TEAM_ECHOES[echoBaseName(t.mainEcho)] ?? []));
  if (t.set) raw.push(...(TEAM_SETS[t.set] ?? []));
  // a buff that scales with a stat scales with the teammate's own (Suisui's Energy Regen), not the receiver's; with no
  // build of theirs to read, its max
  const giver = given.build && sheetOf(given.build, data);
  const out: Effect[] = raw.map((e) => ({
    ...e,
    mods: e.mods.some((m) => m.fromStat) ? e.mods.map(({ fromStat: f, ...m }) => (f ? { ...m, value: giver ? Math.min(f.max, Math.max(0, (giver[f.stat] - f.over) * f.per)) : f.max } : m)) : e.mods,
    id: prefix + e.id,
    group: 'team',
    source: `${who} · ${e.source}`,
    condition: e.condition && { ...e.condition, key: e.condition.key ? prefix + e.condition.key : undefined },
    mode: e.mode && { ...e.mode, key: prefix + e.mode.key },
  }));
  t.custom.forEach((m, i) => {
    if (m.value) out.push({ id: `${prefix}custom.${i}`, group: 'team', source: `${who} · ${m.label || 'Custom'}`, text: m.label || 'Custom buff', mods: [{ key: m.key, value: m.value }] });
  });
  return out;
}

/** The id a toggle / stack count is stored under. */
export const conditionKey = (e: Effect) => e.condition?.key ?? e.id;

/** Option index currently picked for a mode key (0 when never set). */
export const modeChoice = (key: string, conditions: Build['conditions']) => {
  const v = conditions[key];
  return typeof v === 'number' ? v : 0;
};
/** False when the effect belongs to a mode that isn't picked. */
export const inMode = (effect: Effect, conditions: Build['conditions']) => !effect.mode || modeChoice(effect.mode.key, conditions) === effect.mode.is;

/** Level of a toggle / non-stacking effect: 0 = off, 1 = on. */
function toggleLevel(effect: Effect, conditions: Build['conditions']): number {
  if (!inMode(effect, conditions)) return 0;
  const cond = effect.condition;
  if (!cond) return 1;
  if (cond.kind !== 'toggle') return 0;
  return (conditions[conditionKey(effect)] ?? cond.default) ? 1 : 0;
}

/**
 * Current stack limit of every stack condition, after active "max stacks +N" effects.
 * Raises in the same `exclusive` group don't add up (e.g. Cartethyia S2 and Chisa's Outro: +3 total).
 */
export function conditionMaxes(effects: Effect[], conditions: Build['conditions']): Record<string, number> {
  const base: Record<string, number> = {};
  for (const e of effects) if (e.condition?.kind === 'stacks') base[conditionKey(e)] = e.condition.max;
  const to: Record<string, number> = {};
  const by: Record<string, Record<string, number>> = {};
  for (const e of effects) {
    const r = e.raisesMax;
    if (!r || toggleLevel(e, conditions) <= 0) continue;
    if (r.to !== undefined) to[r.key] = Math.max(to[r.key] ?? 0, r.to);
    if (r.by) {
      const groups = (by[r.key] ??= {});
      const g = r.exclusive ?? e.id;
      groups[g] = Math.max(groups[g] ?? 0, r.by);
    }
  }
  const out: Record<string, number> = {};
  for (const [key, max] of Object.entries(base)) {
    out[key] = Math.max(max, to[key] ?? 0) + Object.values(by[key] ?? {}).reduce((a, b) => a + b, 0);
  }
  return out;
}

/** Applies the build's toggles / stack counts. Level 0 = off, 1 = on, N = stacks (clamped to the current limit). */
export function resolveEffects(effects: Effect[], conditions: Build['conditions']): ActiveEffect[] {
  const maxes = conditionMaxes(effects, conditions);
  return effects.map((effect) => {
    const cond = effect.condition;
    if (!cond || cond.kind === 'toggle') return { effect, level: toggleLevel(effect, conditions) };
    if (!inMode(effect, conditions)) return { effect, level: 0 };
    const key = conditionKey(effect);
    const limit = maxes[key] ?? cond.max;
    const v = conditions[key];
    const n = typeof v === 'number' ? v : cond.default === 'max' ? limit : cond.default;
    return { effect, level: Math.max(0, Math.min(limit, n)) };
  });
}

/** Value a mod contributes at the effect's level. */
export function modValue(mod: Effect['mods'][number], effect: Effect, level: number): number {
  if (level <= 0) return 0;
  if (mod.byStacks) return mod.byStacks[Math.min(level, mod.byStacks.length - 1)];
  return effect.condition?.kind === 'stacks' ? mod.value * level : mod.value;
}
