import type { GameData, Weapon } from '../../data/types';
import type { Inflicts } from '../rotation/machine';
import type { Effect } from '../types';
import type { KitEffect, MachineFactory, RecordedTimes, Resonator, TeamEffect } from './types';
import type { LineUpgrade, Shift, SkillLine, TuneKit } from './define';

import { aemeath } from './aemeath';
import { carlotta } from './carlotta';
import { cartethyia } from './cartethyia';
import { chisa } from './chisa';
import { ciaccona } from './ciaccona';
import { denia } from './denia';
import { galbrena } from './galbrena';
import { hiyuki } from './hiyuki';
import { hsin } from './hsin';
import { lily } from './lily';
import { lucilla } from './lucilla';
import { lupa } from './lupa';
import { luukHerssen } from './luukHerssen';
import { lynae } from './lynae';
import { mornye } from './mornye';
import { phoebe } from './phoebe';
import { qingxiao } from './qingxiao';
import { roverElectro } from './roverElectro';
import { shorekeeper } from './shorekeeper';
import { suisui } from './suisui';
import { suoming } from './suoming';
import { zhezhi } from './zhezhi';

/**
 * Every modelled Resonator. Each folder holds one Resonator:
 *   index.ts    the card: name, verified, signature weapon, Negative Status rows, what isn't modelled
 *   skills.ts   every damage line: data, resources, changes by sequence, its own upgrades
 *   resources.ts their resources (max, data slot)
 *   buffs.ts    own general buffs (inherents, Forte, sequences) → Buffs tab, damage
 *   team.ts     buffs for teammates (Outro, team inherents)   → Team tab
 *   machine.ts  rotation machine (buttons → moves, gauges)    → Rotation screen
 *   timings.ts  measured action times from recordings
 * A Resonator not listed here still works: no buffs, the generic machine, default times.
 */
export const RESONATORS: Resonator[] = [
  aemeath, carlotta, cartethyia, chisa, ciaccona, denia, galbrena, hiyuki, hsin, lily, lucilla, lupa, luukHerssen, lynae,
  mornye, phoebe, qingxiao, roverElectro, shorekeeper, suisui, suoming, zhezhi,
];

const byName = new Map(RESONATORS.map((r) => [r.name, r]));
export const resonator = (name: string): Resonator | undefined => byName.get(name);

/** name → value, for every Resonator that has one */
const table = <T>(pick: (r: Resonator) => T | undefined): Record<string, T> =>
  Object.fromEntries(RESONATORS.flatMap((r) => { const v = pick(r); return v === undefined ? [] : [[r.name, v]]; }));

/**
 * Every own buff of a Resonator: buffs.ts plus the skill lines' upgrades (one buff per upgrade, its rows the lines it's
 * on), in sequence order.
 */
export const KITS: Record<string, KitEffect[]> = table((r) => {
  const ups = new Map<LineUpgrade, SkillLine[]>();
  for (const l of r.skills ?? []) for (const u of l.upgrades ?? []) ups.set(u, [...(ups.get(u) ?? []), l]);
  const fromLines: KitEffect[] = [...ups].map(([u, lines]) => {
    const { label, ...rest } = u;
    return { ...rest, appliesTo: { rows: lines.map((l) => ({ kind: l.kind, label: l.label })), ...(label ? { label } : {}) } };
  });
  const all = [...(r.buffs ?? []), ...fromLines];
  return all.length ? all.map((e, i) => [e, i] as const).sort((a, b) => a[0].seq - b[0].seq || a[1] - b[1]).map(([e]) => e) : undefined;
});
export const TEAM_KITS: Record<string, TeamEffect[]> = table((r) => r.team);
export const NOT_MODELLED: Record<string, string[]> = table((r) => r.notModelled);
export const TEAM_NOT_MODELLED: Record<string, string[]> = table((r) => r.teamNotModelled);
/** Negative Status stacks per damage row, keyed "Kind|Row label" (rotation/status.ts looks them up per hit). */
export const STATUS_ROWS: Record<string, Record<string, Inflicts>> = table((r) => {
  // a sequence change to the stacks becomes `fromSeq`
  const rows = (r.skills ?? []).filter((l) => l.inflicts).map((l) => {
    const c = (l.changes ?? []).find((x) => x.inflicts && x.seq && !x.when);
    return [`${l.kind}|${l.label}`, c ? { ...l.inflicts!, fromSeq: [c.seq!, c.inflicts!.stacks] as [number, number] } : l.inflicts!] as const;
  });
  return rows.length ? Object.fromEntries(rows) : undefined;
});
/** Tune Shifting per damage row, keyed "Kind|Row label" (rotation/tune.ts looks them up per hit). */
export const TUNE_ROWS: Record<string, Record<string, Shift[]>> = table((r) => {
  const rows = (r.skills ?? []).filter((l) => l.shifts?.length).map((l) => [`${l.kind}|${l.label}`, l.shifts!] as const);
  return rows.length ? Object.fromEntries(rows) : undefined;
});
/** How each Resonator takes part in Tune Break (responses). */
export const TUNE_KITS: Record<string, TuneKit> = table((r) => r.tune);
export const RECORDED_TIMES: Record<string, RecordedTimes> = table((r) => r.timings);
export const MACHINES: Record<string, MachineFactory> = table((r) => r.machine);
export const SIGNATURE: Record<string, string> = table((r) => r.signatureWeapon);
/** Kits written from the game text only — not yet compared with in-game stat screens. */
export const UNVERIFIED = new Set(RESONATORS.filter((r) => !r.verified && KITS[r.name]).map((r) => r.name));

/** A Resonator's own buffs at a sequence. */
export const characterEffects = (name: string, sequence: number): Effect[] =>
  (KITS[name] ?? []).filter((e) => sequence >= e.seq && (e.maxSeq === undefined || sequence <= e.maxSeq));

export const signatureOf = (characterName: string, data: GameData): Weapon | undefined =>
  data.weapons.find((w) => w.name === SIGNATURE[characterName]);

export type { KitEffect, MachineFactory, RecordedTimes, Resonator, TeamEffect } from './types';
