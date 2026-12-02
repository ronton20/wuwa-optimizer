import type { Snapshot } from './snapshot';

export type MergeKind = 'build' | 'saved' | 'team' | 'rotation' | 'echo';
export type Side = 'local' | 'cloud';
/** One thing that exists in this browser and in the cloud with different contents. */
export interface Conflict { key: string; kind: MergeKind; local: unknown; cloud: unknown }

/** JSON with object keys sorted, so the same data always compares equal whatever order it was written in. */
export function stableJson(v: unknown): string {
  if (Array.isArray(v)) return `[${v.map(stableJson).join(',')}]`;
  if (v && typeof v === 'object') {
    return `{${Object.keys(v).sort().filter((k) => (v as Record<string, unknown>)[k] !== undefined)
      .map((k) => `${JSON.stringify(k)}:${stableJson((v as Record<string, unknown>)[k])}`).join(',')}}`;
  }
  return JSON.stringify(v);
}
const same = (a: unknown, b: unknown) => stableJson(a) === stableJson(b);

type Lists = Pick<Snapshot, 'saved' | 'teams' | 'rotations' | 'bank'>;
const LISTS: [keyof Lists, MergeKind][] = [['saved', 'saved'], ['teams', 'team'], ['rotations', 'rotation'], ['bank', 'echo']];

/** Everything that differs between the two: per Resonator build, per saved build, team and rotation (by id). */
export function conflictsOf(local: Snapshot, cloud: Snapshot): Conflict[] {
  const out: Conflict[] = [];
  for (const id of Object.keys(local.builds)) {
    const l = local.builds[Number(id)];
    const c = cloud.builds?.[Number(id)];
    if (c && !same(l, c)) out.push({ key: `build:${id}`, kind: 'build', local: l, cloud: c });
  }
  for (const [list, kind] of LISTS) {
    const cloudById = new Map((cloud[list] ?? []).map((x) => [x.id, x]));
    for (const l of local[list] ?? []) {
      const c = cloudById.get(l.id);
      if (c && !same(l, c)) out.push({ key: `${kind}:${l.id}`, kind, local: l, cloud: c });
    }
  }
  return out;
}

/**
 * Both sides together: what only one side has is kept, what both have alike stays, and each conflict takes the side
 * `pick` names. Lists keep this browser's order with the cloud's extra items after.
 */
export function mergeSnapshots(local: Snapshot, cloud: Snapshot, pick: (key: string) => Side): Snapshot {
  const builds = { ...cloud.builds, ...local.builds };
  for (const id of Object.keys(builds)) {
    const c = cloud.builds?.[Number(id)];
    if (c && local.builds[Number(id)] && pick(`build:${id}`) === 'cloud') builds[Number(id)] = c;
  }
  const lists = {} as Lists;
  for (const [list, kind] of LISTS) {
    const cloudItems = cloud[list] ?? [];
    const cloudById = new Map(cloudItems.map((x) => [x.id, x]));
    const localIds = new Set((local[list] ?? []).map((x) => x.id));
    const merged = (local[list] ?? []).map((l) => {
      const c = cloudById.get(l.id);
      return c && !same(l, c) && pick(`${kind}:${l.id}`) === 'cloud' ? c : l;
    });
    (lists as Record<string, unknown[]>)[list] = [...merged, ...cloudItems.filter((c) => !localIds.has(c.id))];
  }
  return { ...local, builds, ...lists, mainTeam: local.mainTeam ?? cloud.mainTeam ?? null };
}

export type DiffRow = { left?: string; right?: string; changed: boolean };

/** Line diff, aligned side by side like git's split view: equal lines share a row, changed runs pair up. */
export function diffLines(a: string[], b: string[]): DiffRow[] {
  // longest common subsequence table (items are small: a build is ~100 lines)
  const n = a.length;
  const m = b.length;
  const L = Array.from({ length: n + 1 }, () => new Array<number>(m + 1).fill(0));
  for (let i = n - 1; i >= 0; i--) for (let j = m - 1; j >= 0; j--) L[i][j] = a[i] === b[j] ? L[i + 1][j + 1] + 1 : Math.max(L[i + 1][j], L[i][j + 1]);
  const rows: DiffRow[] = [];
  let i = 0;
  let j = 0;
  let dels: string[] = [];
  let adds: string[] = [];
  // a changed run: lines with the same "path:" share a row, the rest stand alone on their side
  const path = (l: string) => l.slice(0, l.indexOf(': ') + 1) || l;
  const flush = () => {
    let k = 0;
    for (const d of dels) {
      const at = adds.findIndex((x, n) => n >= k && path(x) === path(d));
      if (at < 0) { rows.push({ left: d, changed: true }); continue; }
      while (k < at) rows.push({ right: adds[k++], changed: true });
      rows.push({ left: d, right: adds[k++], changed: true });
    }
    while (k < adds.length) rows.push({ right: adds[k++], changed: true });
    dels = [];
    adds = [];
  };
  while (i < n || j < m) {
    if (i < n && j < m && a[i] === b[j]) { flush(); rows.push({ left: a[i], right: b[j], changed: false }); i++; j++; }
    else if (j < m && (i >= n || L[i][j + 1] >= L[i + 1][j])) adds.push(b[j++]);
    else dels.push(a[i++]);
  }
  flush();
  return rows;
}
