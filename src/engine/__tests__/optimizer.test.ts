import { describe, expect, it } from 'vitest';
import data from '../../data/current';
import { defaultBuild, teamBuild } from '../../state/buildStore';
import { collectEffects } from '../effects';
import { applyCandidate, optimize, teamValue } from '../optimizer/optimizer';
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
  const r = optimize(builds[carte], data, { weapons: 'five', otherRank: 1, sets: 'all' }, value);

  it('never does worse than the current build, and applying #1 gives its team DPS', () => {
    expect(r.current).toBeCloseTo(value(builds[carte]), 6);
    expect(r.best[0].value).toBeGreaterThanOrEqual(r.current);
    expect(value(applyCandidate(builds[carte], data, r.best[0]))).toBeCloseTo(r.best[0].value, 6);
  });

  it('applying #1 to my builds gives the same team DPS, also for a member with no saved build yet', () => {
    const cia = char('Ciaccona').id;
    const none = Object.fromEntries(Object.entries(own).filter(([id]) => Number(id) !== cia)) as Record<number, Build>;
    const start = Object.fromEntries(members.map((m) => [m, teamBuild(m, members, none)]));
    const c = optimize(start[cia], data, { weapons: 'mine', otherRank: 1, sets: 'all' }, teamValue(rotation, start, data)).best[0];
    const after = { ...none, [cia]: applyCandidate(defaultBuild(cia), data, c) };
    const sim = teamValue(rotation, Object.fromEntries(members.map((m) => [m, teamBuild(m, members, after)])), data);
    expect(sim(teamBuild(cia, members, after))).toBeCloseTo(c.value, 6);
  });

  it('applied builds fill 4-3-3-1-1 with five different echoes, so the set counts in game', () => {
    for (const c of r.best) {
      const b = applyCandidate(builds[carte], data, c);
      const names = b.echoes.map((p) => data.echoes.find((e) => e.id === p!.echoId)!.name.replace(/^Phantom:\s*/, '').replace(/:/g, '').toLowerCase());
      expect(new Set(names).size).toBe(5);
      expect(b.echoes.map((p) => data.echoes.find((e) => e.id === p!.echoId)!.cost)).toEqual([4, 3, 3, 1, 1]);
      const top = data.sonatas.find((s) => s.id === c.sets[0])!;
      const need = Math.max(...top.effects.map((e) => e.pieces));
      expect(collectEffects(b, data).some((e) => e.source === `${top.name} ${need}pc`) || top.name === 'Moonlit Clouds', top.name).toBe(true);
    }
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

/** Five different echoes of a set, 4-3-3-1-1, so it counts as a 5-piece. */
function echoesOf(setId: number) {
  return applyCandidate(defaultBuild(carte), data, { weapon: defaultBuild(carte).weapon, sets: [setId, setId], mainEchoId: data.echoes.find((e) => e.cost === 4 && e.sets.includes(setId) && !/^Phantom/.test(e.name))!.id, mains: ['critRate', 'atkPct', 'atkPct', 'atkPct', 'atkPct'] }).echoes;
}
