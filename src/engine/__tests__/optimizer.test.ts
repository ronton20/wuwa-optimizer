import { describe, expect, it } from 'vitest';
import data from '../../data/current';
import { defaultBuild, teamBuild } from '../../state/buildStore';
import { collectEffects } from '../effects';
import { applyCandidate, optimize, piecesFor, teamValue, type SetPick } from '../optimizer/optimizer';
import { SET_NO_SELF_EFFECT } from '../effects/echoes';
import type { RotationStep } from '../rotation/sim';
import type { Build, Effect } from '../types';
import { BUILDS } from './builds';

const char = (name: string) => data.characters.find((c) => c.name === name)!;
const press = (name: string, ...buttons: string[]): RotationStep[] => buttons.map((button) => ({ char: char(name).id, button }));
// the owner's ToA floor 1 press list (rotation.test.ts)
const rotation = {
  freezeLiberation: true,
  steps: [
    ...press('Chisa', 'skill', 'basic', 'basic', 'basic', 'liberation', 'echo'), { char: char('Chisa').id, button: 'skill', option: 1 }, ...press('Chisa', 'basic', 'basic', 'basic'),
    { char: char('Ciaccona').id, button: 'basic', swap: 'intro' as const }, ...press('Ciaccona', 'basic', 'jump', 'basic', 'basic', 'basic', 'skill', 'heavy', 'liberation'),
    { char: char('Cartethyia').id, button: 'basic', swap: 'intro' as const },
    ...press('Cartethyia', 'basic', 'basic', 'skill', 'basic', 'liberation', 'skill', 'echo', 'jump', 'basic', 'basic', 'skill', 'basic', 'basic', 'basic', 'heavy', 'basic', 'liberation'),
  ],
};
const members = ['Chisa', 'Ciaccona', 'Cartethyia'].map((n) => char(n).id);
const own = Object.fromEntries(members.map((id) => [id, BUILDS.find((b) => b.build.characterId === id)?.build ?? defaultBuild(id)])) as Record<number, Build>;
const builds = Object.fromEntries(members.map((m) => [m, teamBuild(m, members, own)]));
const carte = char('Cartethyia').id;

describe('optimizer (team rotation DPS)', () => {
  const value = teamValue(rotation, builds, data);
  const r = optimize(builds[carte], data, { weapons: 'five', rank5: 1, rank4: 5, sets: 'all' }, value);

  it('never does worse than the current build, and applying #1 gives its team DPS', () => {
    expect(r.current).toBeCloseTo(value(builds[carte]), 6);
    expect(r.best[0].value).toBeGreaterThanOrEqual(r.current);
    expect(value(applyCandidate(builds[carte], data, r.best[0]))).toBeCloseTo(r.best[0].value, 6);
  });

  it('applying #1 to my builds gives the same team DPS, also for a member with no saved build yet', () => {
    const cia = char('Ciaccona').id;
    const none = Object.fromEntries(Object.entries(own).filter(([id]) => Number(id) !== cia)) as Record<number, Build>;
    const start = Object.fromEntries(members.map((m) => [m, teamBuild(m, members, none)]));
    const c = optimize(start[cia], data, { weapons: 'mine', rank5: 1, rank4: 5, sets: 'all' }, teamValue(rotation, start, data)).best[0];
    const after = { ...none, [cia]: applyCandidate(defaultBuild(cia), data, c) };
    const sim = teamValue(rotation, Object.fromEntries(members.map((m) => [m, teamBuild(m, members, after)])), data);
    expect(sim(teamBuild(cia, members, after))).toBeCloseTo(c.value, 6);
  });

  it('applied builds stay within 12 cost, with five different echoes and every set counting in game', () => {
    for (const c of r.best) {
      const b = applyCandidate(builds[carte], data, c);
      const echo = (id: number) => data.echoes.find((e) => e.id === id)!;
      const names = b.echoes.map((p) => echo(p!.echoId).name.replace(/^Phantom:\s*/, '').replace(/:/g, '').toLowerCase());
      expect(new Set(names).size).toBe(5);
      expect(b.echoes.map((p) => echo(p!.echoId).cost)).toEqual(c.costs);
      expect(c.costs.reduce((a, x) => a + x, 0)).toBeLessThanOrEqual(12);
      for (const p of c.sets) {
        const name = data.sonatas.find((s) => s.id === p.id)!.name;
        expect(b.echoes.filter((x) => x!.setId === p.id).length, name).toBeGreaterThanOrEqual(p.n);
        expect(collectEffects(b, data).some((e) => e.source === `${name} ${p.n}pc`) || SET_NO_SELF_EFFECT.includes(name), `${name} ${p.n}pc`).toBe(true);
      }
    }
  });

  it('weapons other than the equipped one take the rank set for their rarity', () => {
    for (const c of r.best) if (c.weapon.id !== builds[carte].weapon.id) expect(c.weapon.rank).toBe(1);
  });

  it("keeps each slot's substats", () => {
    const b = applyCandidate(builds[carte], data, r.best[0]);
    b.echoes.forEach((p, i) => expect(p!.subs).toEqual(builds[carte].echoes[i]?.subs ?? []));
  });
});

describe('Energy Regen', () => {
  const er = (v: number): Effect => ({ id: 'er', group: 'team', source: 'test', text: '', mods: [{ key: 'energyRegen', value: v }] });
  const ids = members;

  it('a build that can no longer repeat the rotation (out of Energy on the second pass) is worth nothing', () => {
    const steps = [...press('Chisa', 'skill', 'basic', 'liberation'), { char: char('Ciaccona').id, button: 'basic', swap: 'quick' as const }, ...press('Ciaccona', 'liberation')];
    const mine = Object.fromEntries(ids.map((m) => [m, defaultBuild(m)])) as Record<number, Build>;
    mine[ids[0]] = { ...mine[ids[0]], extra: [er(3000)] };
    const start = Object.fromEntries(ids.map((m) => [m, teamBuild(m, ids, mine)]));
    const value = teamValue({ steps }, start, data);
    expect(value(start[ids[0]])).toBeGreaterThan(0);
    expect(value({ ...start[ids[0]], extra: [] })).toBe(0);
  });

  it("a teammate's ER-scaled buff follows the giver's Energy Regen (Song of Feathered Trace: 0.1% ATK per 1%, max 25%)", () => {
    const feather = data.sonatas.find((s) => s.name === 'Song of Feathered Trace')!.id;
    const giver = (more: number): Build => ({ ...defaultBuild(carte), echoes: echoesOf(feather), extra: [er(more)] });
    const atk = (g: Build) => collectEffects({ ...defaultBuild(ids[0]), team: [{ characterId: carte, sequence: 0, custom: [], linked: true, build: g }, null] }, data)
      .find((e) => e.id === 't1.s.feather')!.mods[0].value;
    expect(atk(giver(100)) - atk(giver(0))).toBeCloseTo(10, 6); // +100% Energy Regen = +10% ATK
    expect(atk(giver(300))).toBe(25); // capped
  });
});

describe('layouts the game allows', () => {
  const set = (name: string) => data.sonatas.find((s) => s.name === name)!.id;
  const echo = (name: string) => data.echoes.find((e) => e.name === name)!.id;
  const weapon = defaultBuild(carte).weapon;
  const fill = (costs: number[], sets: SetPick[], main: string) =>
    piecesFor(defaultBuild(carte), data, { weapon, costs, sets, mainEchoId: echo(main), mains: costs.map((c) => (c === 4 ? 'critRate' : c === 3 ? 'atkPct' : 'atkPct')) });

  it('a 3-cost main echo (Lucilla: Glommoth, 3-4-3-1-1 Snowfall)', () => {
    const p = fill([3, 4, 3, 1, 1], [{ id: set('Wishes of Quiet Snowfall'), n: 5 }], 'Glommoth')!;
    expect(p.map((x) => data.echoes.find((e) => e.id === x!.echoId)!.cost)).toEqual([3, 4, 3, 1, 1]);
    expect(p[0]!.echoId).toBe(echo('Glommoth'));
  });

  it('4-4-1-1-1 (Cartethyia, 11 cost)', () => {
    expect(fill([4, 4, 1, 1, 1], [{ id: set('Windward Pilgrimage'), n: 5 }], 'Reminiscence: Fleurdelys')).not.toBeNull();
  });

  it('3 + 2 in any slots (Chisa: Thread of Severed Fate on 4-3-1, Midnight Veil on 3-1)', () => {
    const p = fill([4, 3, 3, 1, 1], [{ id: set('Thread of Severed Fate'), n: 3 }, { id: set('Midnight Veil'), n: 2 }], 'Reminiscence: Threnodian - Leviathan')!;
    expect(p.filter((x) => x!.setId === set('Thread of Severed Fate'))).toHaveLength(3);
    expect(p.filter((x) => x!.setId === set('Midnight Veil'))).toHaveLength(2);
  });

  it('2 + 2 with the main echo as a 1-piece of its own set', () => {
    const p = fill([4, 3, 3, 1, 1], [{ id: set('Freezing Frost'), n: 2 }, { id: set('Wishes of Quiet Snowfall'), n: 2 }], 'Reminiscence: Fleurdelys')!;
    expect(p.slice(1).map((x) => x!.setId).sort()).toEqual([set('Freezing Frost'), set('Freezing Frost'), set('Wishes of Quiet Snowfall'), set('Wishes of Quiet Snowfall')].sort());
    expect(data.echoes.find((e) => e.id === p[0]!.echoId)!.sets).toContain(p[0]!.setId);
  });
});

/** Five different echoes of a set, 4-3-3-1-1, so it counts as a 5-piece. */
function echoesOf(setId: number) {
  return applyCandidate(defaultBuild(carte), data, { weapon: defaultBuild(carte).weapon, costs: [4, 3, 3, 1, 1], sets: [{ id: setId, n: 5 }], mainEchoId: data.echoes.find((e) => e.cost === 4 && e.sets.includes(setId) && !/^Phantom/.test(e.name))!.id, mains: ['critRate', 'atkPct', 'atkPct', 'atkPct', 'atkPct'] }).echoes;
}
