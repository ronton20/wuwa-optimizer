import { describe, it, expect } from 'vitest';
import { conflictsOf, diffLines, mergeSnapshots, stableJson } from '../merge';
import type { Snapshot } from '../snapshot';
import { defaultBuild } from '../buildStore';

const snap = (p: Partial<Snapshot>): Snapshot => ({ app: 'wuwa-optimizer', version: 1, exportedAt: '', builds: {}, saved: [], teams: [], mainTeam: null, rotations: [], settings: { focus: 'avg' }, ...p } as Snapshot);

describe('merging this browser with the cloud', () => {
  const a = defaultBuild(1108);
  const b = { ...defaultBuild(1108), sequence: 6 };
  const team = (id: string, name: string) => ({ id, name, members: [1108, 1109, 1110] });

  it('keeps what only one side has, and finds only real differences', () => {
    const local = snap({ builds: { 1108: a, 1205: defaultBuild(1205) }, teams: [team('t1', 'Frost'), team('t2', 'Local only')] });
    // same team with its keys in another order is not a conflict
    const cloud = snap({ builds: { 1108: b, 1506: defaultBuild(1506) }, teams: [{ members: [1108, 1109, 1110], name: 'Frost', id: 't1' }, team('t3', 'Cloud only')] });
    const c = conflictsOf(local, cloud);
    expect(c.map((x) => x.key)).toEqual(['build:1108']);
    const merged = mergeSnapshots(local, cloud, () => 'local');
    expect(Object.keys(merged.builds).sort()).toEqual(['1108', '1205', '1506']);
    expect(merged.builds[1108].sequence).toBe(a.sequence);
    expect(merged.teams.map((t) => t.id)).toEqual(['t1', 't2', 't3']);
  });

  it('takes the cloud side where the user picks it', () => {
    const local = snap({ builds: { 1108: a }, teams: [team('t1', 'Frost')] });
    const cloud = snap({ builds: { 1108: b }, teams: [team('t1', 'Frost team')] });
    expect(conflictsOf(local, cloud).map((x) => x.key)).toEqual(['build:1108', 'team:t1']);
    const merged = mergeSnapshots(local, cloud, (k) => (k === 'team:t1' ? 'cloud' : 'local'));
    expect(merged.builds[1108].sequence).toBe(a.sequence);
    expect(merged.teams[0].name).toBe('Frost team');
  });

  it('pairs changed lines by their path, not by position', () => {
    const rows = diffLines(['a: 1', 'echo[5]: X', 'echo[5].sub: Y', 'seq: 6'], ['a: 1', 'seq: 2']);
    expect(rows.slice(1)).toEqual([
      { left: 'echo[5]: X', changed: true },
      { left: 'echo[5].sub: Y', changed: true },
      { left: 'seq: 6', right: 'seq: 2', changed: true },
    ]);
  });

  it('compares regardless of key order', () => {
    expect(stableJson({ b: 1, a: [{ d: 2, c: 3 }] })).toBe(stableJson({ a: [{ c: 3, d: 2 }], b: 1 }));
  });

  it('lines up a side-by-side diff like git', () => {
    const rows = diffLines(['name: A', 'seq: 0', 'weapon: X'], ['name: A', 'seq: 6', 'weapon: X', 'rank: 5']);
    expect(rows).toEqual([
      { left: 'name: A', right: 'name: A', changed: false },
      { left: 'seq: 0', right: 'seq: 6', changed: true },
      { left: 'weapon: X', right: 'weapon: X', changed: false },
      { right: 'rank: 5', changed: true },
    ]);
  });
});
