import { describe, expect, it } from 'vitest';
import data from '../../data/current';
import type { Rotation } from '../../engine/rotation/sim';
import { defaultBuild } from '../buildStore';
import { rotationDps, rotationFor } from '../rotationDps';

const id = (n: string) => data.characters.find((c) => c.name === n)!.id;
const [H, L, S, C] = ['Hiyuki', 'Lucilla', 'Suisui', 'Chisa'].map(id);
const frost = { id: 'frost', name: 'Frost', members: [H, L, S] };
const other = { id: 'other', name: 'Other', members: [C, H] };
const rot = (teamId: string, char: number): Rotation => ({ id: `r-${teamId}`, name: 'R', teamId, steps: [{ char, button: 'basic' }, { char, button: 'skill' }] });

describe('rotation DPS for a Resonator', () => {
  it('uses the main team when the Resonator is in it, else their first team with a rotation', () => {
    const s = { teams: [other, frost], mainTeam: 'frost', rotations: [rot('other', C), rot('frost', H)] };
    expect(rotationFor(H, s)?.team.id).toBe('frost');
    expect(rotationFor(C, s)?.team.id).toBe('other');
    expect(rotationFor(id('Jiyan'), s)).toBeUndefined();
    // a team whose rotations are all empty doesn't count
    expect(rotationFor(H, { ...s, rotations: [{ ...rot('frost', H), steps: [] }, rot('other', C)] })?.team.id).toBe('other');
  });

  it("swaps one member's build for a saved one", () => {
    const builds = { [H]: defaultBuild(H), [L]: defaultBuild(L), [S]: defaultBuild(S) };
    const base = rotationDps(frost, rot('frost', H), builds);
    const better = rotationDps(frost, rot('frost', H), builds, { ...defaultBuild(H), sequence: 6 });
    expect(base.dps).toBeGreaterThan(0);
    expect(better.dps).toBeGreaterThan(base.dps);
  });
});

describe('a team owns its fight setup', () => {
  const builds = { [H]: defaultBuild(H), [L]: defaultBuild(L), [S]: defaultBuild(S) };
  const lib: Rotation = { id: 'r', name: 'R', teamId: 'frost', steps: [{ char: H, button: 'basic' }, { char: H, button: 'liberation' }, { char: H, button: 'basic' }] };

  it("its enemy and a custom buff for one member count; the builds aren't changed", () => {
    const base = rotationDps(frost, lib, builds).dps;
    const tougher = rotationDps({ ...frost, enemy: { level: 120, res: { Glacio: 40 } as never } }, lib, builds).dps;
    expect(tougher).toBeLessThan(base);
    const buffed = rotationDps({ ...frost, custom: [{ id: 'a', key: 'atkPct', value: 50, target: H }] }, lib, builds).dps;
    expect(buffed).toBeGreaterThan(base);
    expect(builds[H].extra).toBeUndefined();
  });

  it('a timed custom buff is up only after its action, for its seconds', () => {
    const timed = { ...frost, custom: [{ id: 'a', key: 'atkPct' as const, value: 100, target: 'team' as const, on: 'liberation' as const, seconds: 30 }] };
    const r = rotationDps(timed, lib, builds);
    const base = rotationDps(frost, lib, builds);
    expect(r.moves[0].damage).toBeCloseTo(base.moves[0].damage); // before the Liberation
    expect(r.moves.at(-1)!.damage).toBeGreaterThan(base.moves.at(-1)!.damage * 1.2);
    expect(r.lanes.some((l) => l.label.includes('Custom buff'))).toBe(true);
  });
});
