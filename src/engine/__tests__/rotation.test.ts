import { describe, expect, it } from 'vitest';
import data from '../../data/current';
import { defaultBuild } from '../../state/buildStore';
import { uniformRes } from '../damage/enemy';
import { computeDamage } from '../damage/damage';
import { genericMachine, moveName } from '../rotation/machine';
import { gainOf } from '../resonators/define';
import { Skill as HiyukiSkill } from '../resonators/hiyuki/skills';
import { Resource as HiyukiResource } from '../resonators/hiyuki/resources';
const FROSTHEART_SKILL = gainOf(HiyukiSkill.FrostblightJadeCleave, HiyukiResource.Frostheart);
const FROSTHEART_VISION = gainOf(HiyukiSkill.ForeclaimingInwardVision, HiyukiResource.Frostheart);
import { weaponEffects } from '../effects/weapons';
import { hasKit } from '../index';
import { machineFor } from '../rotation/machineFor';
import { maxEnergyOf, moveResources, simulate, type RotationStep } from '../rotation/sim';
import { DEFAULT_TIMES, FROZEN_LIBERATION_TIME, timedRule } from '../rotation/timing';
import { SNOW_RUST_BITE } from '../rotation/status';
import type { Build, Teammate } from '../types';

const char = (name: string) => data.characters.find((c) => c.name === name)!;
const mate = (name: string): Teammate => ({ characterId: char(name).id, sequence: 0, custom: [] });
const build = (name: string, team: string[] = []): Build => ({ ...defaultBuild(char(name).id), enemy: { level: 100, res: uniformRes(0) }, team: team.map(mate) });
const press = (name: string, ...buttons: string[]): RotationStep[] => buttons.map((button) => ({ char: char(name).id, button }));

const H = 'Hiyuki', L = 'Lucilla', S = 'Suisui';
const team = () => ({
  [char(H).id]: build(H, [L, S]),
  [char(L).id]: build(L, [H, S]),
  [char(S).id]: build(S, [H, L]),
});

describe('rotation machines', () => {
  it('Basic presses walk the combo stages and loop', () => {
    const m = machineFor(char(L).id, data);
    let s = m.initial();
    const rows: string[] = [];
    for (let i = 0; i < 5; i++) { const r = m.press(s, 'basic'); rows.push(r.move.rows[0].row); s = r.state; }
    expect(rows[0]).toMatch(/Stage 1/);
    expect(rows[1]).toMatch(/Stage 2/);
    expect(new Set(rows).size).toBeLessThan(5);
  });

  it('every Resonator has a working generic machine', () => {
    for (const c of data.characters) {
      const m = genericMachine(c);
      for (const b of m.buttons) expect(() => m.press(m.initial(), b.id), `${c.name} · ${b.id}`).not.toThrow();
    }
  });

  it('every Resonator has the same five buttons', () => {
    for (const c of data.characters) expect(machineFor(c.id, data).buttons.slice(0, 5).map((b) => b.id), c.name).toEqual(['basic', 'heavy', 'skill', 'liberation', 'echo']);
    expect(machineFor(char(H).id, data).buttons.map((b) => b.id)).toEqual(['basic', 'heavy', 'skill', 'liberation', 'echo', 'stance', 'tuneBreak']);
    expect(machineFor(char(S).id, data).buttons.map((b) => b.id)).toEqual(['basic', 'heavy', 'skill', 'liberation', 'echo', 'tuneBreak']);
  });

  it("Hiyuki: each button does what it does in the game at that point", () => {
    const m = machineFor(char(H).id, data);
    let s = m.initial();
    const go = (b: string) => { const r = m.press(s, b); s = r.state; return r.move; };
    expect(go('basic').rows[0].row).toBe('Basic Attack - Present Self Stage 1 DMG');
    expect(go('skill').rows[0].row).toBe('Resonance Skill - Present Self DMG');
    expect(go('basic').rows[0].row).toBe('Basic Attack - Present Self Stage 3 DMG'); // the skill chains into Stage 3, enhanced: +200
    expect(go('heavy').warn).toMatch(/300 Dedication \(has 200\)/);
    expect(go('liberation').rows[0].row).toBe('Foreclaiming: Inward Vision DMG');
    for (let n = 1; n <= 5; n++) expect(go('basic').rows[0].row).toBe(`Basic Attack - Foreclaimed Self Stage ${n} DMG`);
    expect(go('heavy').rows[0].row).toBe('Heavy Attack - Foreclaimed Self DMG');
    // three Iai fill Whiteout Bitterfrost: Heavy becomes Bitterfrost (+1 Snowforged Blade)
    for (let n = 0; n < 3; n++) expect(go('iai').rows[0].row).toBe('Basic Attack - Iai DMG');
    const bitter = go('heavy');
    expect(bitter.rows[0].row).toBe('Heavy Attack - Bitterfrost: Foreclaimed Self DMG');
    expect(bitter.label).toBe('Heavy Attack - Bitterfrost: Foreclaimed Self');
    expect(go('heavy').rows[0].row).toBe('Heavy Attack - Foreclaimed Self DMG');
    expect(go('skill').label).toBe('Resonance Skill - Frostblight: Jade Cleave');
    const blade = go('liberation');
    expect(blade.rows[0].bonus?.times).toBe(2); // 1 from her inherent + 1 from Bitterfrost
    expect(go('basic').rows[0].row).toBe('Basic Attack - Present Self Stage 1 DMG');
  });

  it('moves are named with their type', () => {
    const c = char(H);
    const lib = c.skills.find((s) => s.kind === 'Liberation')!;
    const intro = c.skills.find((s) => s.kind === 'Intro')!;
    expect(moveName(lib, 'Foreclaiming: Inward Vision DMG')).toBe('Resonance Liberation - Foreclaiming: Inward Vision');
    expect(moveName(intro, 'Skill DMG')).toBe(`Intro Skill - ${intro.name}`);
    expect(machineFor(char(S).id, data).exact.every((b) => / - /.test(b.label))).toBe(true);
  });

  it('Concerto and Energy come from the game data', () => {
    const m = machineFor(char(H).id, data);
    const res = (b: string, s = m.initial()) => moveResources(char(H), m.press(s, b).move);
    expect(res('basic').concerto).toBeCloseTo(2.44);
    expect(res('intro').concerto).toBe(10);
    expect(res('liberation').concerto).toBe(20); // Inward Vision: its own Concerto Regen row
    expect(res('liberation').cost).toBe(0); // and it costs no Energy
    const fore = m.press(m.initial(), 'liberation').state;
    expect(res('liberation', fore).cost).toBe(125); // Blade Liberation
  });

  it('every row a hand-made machine names exists', () => {
    const m = machineFor(char(H).id, data);
    const labels = new Set(char(H).skills.flatMap((s) => s.rows.map((r) => `${s.kind}|${r.label}`)));
    let s = m.initial();
    for (const b of ['basic', 'skill', 'basic', 'heavy', 'intro', 'liberation', 'basic', 'heavy', 'iai', 'iai', 'iai', 'heavy', 'skill', 'iai', 'intro', 'liberation']) {
      const r = m.press(s, b); s = r.state;
      for (const row of r.move.rows) expect(labels.has(`${row.skillKind}|${row.row}`), `${b} → ${row.row}`).toBe(true);
    }
  });
});

describe('rotation simulation', () => {
  it('adds up damage and time, and DPS = damage / time', () => {
    const r = simulate({ steps: press(L, 'basic', 'basic', 'basic') }, team(), data);
    expect(r.moves).toHaveLength(3);
    expect(r.total).toBeGreaterThan(0);
    expect(r.time).toBeCloseTo(3 * DEFAULT_TIMES.basic);
    expect(r.dps).toBeCloseTo(r.total / r.time);
  });

  it('switching Resonators adds the Intro of the one coming in', () => {
    const r = simulate({ steps: [...press(L, 'basic'), ...press(H, 'basic')], fullConcerto: true }, team(), data);
    expect(r.moves.map((m) => m.move.kind)).toContain('Intro');
    // Hiyuki's Intro chains into Present Self Stage 3
    expect(r.moves.at(-1)!.move.rows[0].row).toBe('Basic Attack - Present Self Stage 3 DMG');
  });

  it("an Outro buff is up only after that teammate's Outro, and only for its duration", () => {
    // Hiyuki's Outro: Glacio DMG of the others Amplified for 20s
    const steps: RotationStep[] = [...press(L, 'basic'), ...press(H, 'basic'), ...press(L, 'basic')];
    const r = simulate({ steps, fullConcerto: true }, team(), data);
    const lucilla = r.moves.filter((m) => m.char === char(L).id && m.via === 'press');
    expect(lucilla[0].buffs.some((b) => b.includes('Snowlight'))).toBe(false);
    expect(lucilla[1].buffs.some((b) => b.includes('Snowlight'))).toBe(true);
    const lane = r.lanes.find((l) => l.owner === char(H).id && l.label.includes('Snowlight'))!;
    expect(lane.rule.seconds).toBe(20);

    // long enough later, it has run out
    const late = simulate({ steps: [...steps, ...Array.from({ length: 40 }, () => press(L, 'basic')[0])], fullConcerto: true }, team(), data);
    const last = late.moves.at(-1)!;
    expect(last.buffs.some((b) => b.includes('Snowlight'))).toBe(false);
    expect(last.t).toBeGreaterThan(20);
  });

  it('the same move hits harder while a timed buff is up', () => {
    const before = simulate({ steps: press(L, 'skill') }, team(), data).moves[0].damage;
    const r = simulate({ steps: [...press(H, 'basic'), ...press(L, 'skill')], fullConcerto: true }, team(), data);
    const after = r.moves.filter((m) => m.char === char(L).id && m.via === 'press')[0].damage;
    expect(after).toBeGreaterThan(before);
  });

  it('Tower of Adversity time freeze shortens Liberations', () => {
    const steps = press(H, 'heavy', 'liberation');
    const normal = simulate({ steps }, team(), data);
    const frozen = simulate({ steps, freezeLiberation: true }, team(), data);
    expect(normal.time - frozen.time).toBeCloseTo(HiyukiSkill.ForeclaimingInwardVision.seconds! - FROZEN_LIBERATION_TIME);
    expect(frozen.total).toBeCloseTo(normal.total);
  });

  it('a step can set its own time', () => {
    const r = simulate({ steps: [{ char: char(H).id, button: 'basic', seconds: 2.5 }] }, team(), data);
    expect(r.time).toBe(2.5);
  });

  it('a switch is Outro + Intro only with full Concerto, unless forced', () => {
    const steps = [...press(L, 'basic'), ...press(H, 'basic')];
    const empty = simulate({ steps }, team(), data);
    expect(empty.swaps[1]).toBe('quick');
    expect(empty.moves.some((m) => m.move.kind === 'Intro')).toBe(false);
    const forced = simulate({ steps: [steps[0], { ...steps[1], swap: 'intro' }] }, team(), data);
    expect(forced.swaps[1]).toBe('intro');
    expect(forced.moves.find((m) => m.move.kind === 'Outro')!.warn.join()).toMatch(/Concerto isn't full/);
    // Concerto resets on Outro
    const full = simulate({ steps, fullConcerto: true }, team(), data);
    expect(full.moves.find((m) => m.move.kind === 'Outro')!.concerto).toBe(0);
  });

  it("support Outro buffs last their full time; 'incoming Resonator' ones end when that Resonator leaves", () => {
    // Suisui's Outro (team All DMG Amplified, 30s) stays up through switches
    const steps: RotationStep[] = [...press(S, 'basic'), ...press(H, 'basic'), ...press(L, 'basic'), ...press(H, 'basic')];
    const r = simulate({ steps, fullConcerto: true }, team(), data);
    const lane = r.lanes.find((l) => l.owner === char(S).id && /Rippling Waters/.test(l.label))!;
    expect(lane.rule.incomingOnly).toBe(false);
    expect(lane.rule.seconds).toBe(30);
    const lastHiyuki = r.moves.filter((m) => m.char === char(H).id && m.via === 'press').at(-1)!;
    expect(lastHiyuki.buffs.some((b) => /Rippling Waters/.test(b))).toBe(true);
  });

  it('Liberations spend Resonance Energy and warn when short', () => {
    const r = simulate({ steps: press(S, 'liberation', 'liberation') }, team(), data);
    expect(r.moves[0].warn).toEqual([]);
    expect(r.moves[1].warn.join()).toMatch(/Not enough Resonance Energy/);
  });

  it("the in-game Suisui > Lucilla > Hiyuki rotation gives the in-game resources", () => {
    const steps: RotationStep[] = [
      ...press(S, 'basic', 'basic', 'basic', 'basic', 'skill', 'basic', 'basic', 'basic', 'basic', 'liberation', 'echo'),
      { char: char(L).id, button: 'skill', swap: 'intro' }, ...press(L, 'liberation', 'basic', 'echo'),
      { char: char(H).id, button: 'basic', swap: 'intro' },
      ...press(H, 'heavy', 'liberation', 'echo', 'basic', 'basic', 'basic', 'basic', 'basic', 'skill', 'skill', 'iai', 'iai', 'iai', 'heavy', 'liberation'),
    ];
    const r = simulate({ steps, freezeLiberation: true }, team(), data);
    const res = (i: number, c: string) => r.states[i].get(char(c).id)!.res!;
    const label = (i: number) => r.moves.filter((m) => m.step === i && m.via === 'press')[0].move.label;
    // Suisui: Zephyr ×4 fills Cloud Breath, Skill is Awakening Spring, Drizzle ×4 = 600 Floral Epistle
    expect(label(4)).toBe('Resonance Skill - Awakening Spring');
    expect(res(8, S).epistle).toBe(600);
    expect(r.moves.find((m) => m.move.kind === 'Outro' && m.char === char(S).id)!.move.tags).toEqual({ 'Floral Epistle': 600 });
    // Lucilla: Intro 2 Photos, Spotlight 3, Liberation, held Basic spends them
    expect(Math.floor(r.states[11].get(char(L).id)!.res!.trace / 50)).toBe(3);
    expect(label(13)).toMatch(/Tracing Forms 1-2-3 \+ Oblivion ×3 \+ Letting It Go/);
    expect(r.moves.filter((m) => m.step === 13)[0].concerto).toBe(100);
    // Hiyuki: Intro 200 → Basic 3 300 → Frost Splinter 0
    expect(label(15)).toBe('Basic Attack - Present Self Stage 3');
    expect(res(15, H).dedication).toBe(300);
    expect(res(16, H).dedication).toBe(0);
    expect(res(17, H)).toMatchObject({ frostheart: FROSTHEART_VISION, iai: 3, bitterfrost: 0 });
    expect(label(25)).toBe('Resonance Skill - Frostblight: Petalfall');
    expect(res(25, H)).toMatchObject({ frostheart: 300, iai: 3, bitterfrost: 0 });
    expect(res(28, H)).toMatchObject({ frostheart: 0, iai: 0, bitterfrost: 3 });
    expect(label(29)).toBe('Heavy Attack - Bitterfrost: Foreclaimed Self');
    expect(res(29, H)).toMatchObject({ bitterfrost: 0, blades: 2 }); // 1 from her inherent at the start + 1
    expect(label(30)).toMatch(/Blade Liberation \(2 Snowforged Blades\)/);
    // no warnings on Hiyuki's or Lucilla's own moves
    expect(r.moves.filter((m) => m.via === 'press' && m.char !== char(S).id).flatMap((m) => m.warn)).toEqual([]);
    // Suisui's 600 Floral Epistle Outro unlocks her 400+ buff lane
    expect(r.lanes.some((l) => l.owner === char(S).id && l.rule.needs?.min === 400)).toBe(true);
  });

  it('Blade Liberation uses as many Snowforged Blades as the step picks', () => {
    const m = machineFor(char(H).id, data);
    const s = { stage: 0, family: 'fore', form: 'fore', res: { blades: 3 } };
    expect(m.press(s, 'liberation').move.rows[0].bonus?.times).toBe(3);
    const one = m.press(s, 'liberation', 1);
    expect(one.move.rows[0].bonus?.times).toBe(1);
    expect(one.state.res!.blades).toBe(2);
    expect(one.move.choice!.options).toEqual(['0', '1', '2', '3']);
  });

  it("Lucilla's Skill can be Spotlight or Compensate", () => {
    const m = machineFor(char(L).id, data);
    expect(m.press(m.initial(), 'skill').move.rows[0].row).toBe('Spotlight DMG');
    expect(m.press(m.initial(), 'skill', 1).move.rows[0].row).toBe('Compensate DMG');
  });

  it("Hiyuki's position: Jade Cleave launches her, mid-air Basics end in a plunge that lands her", () => {
    const m = machineFor(char(H).id, data);
    let s = m.press(m.initial(), 'liberation').state;
    const go = (b: string) => { const r = m.press(s, b); s = r.state; return r.move.rows[0].row; };
    expect(go('skill')).toBe('Frostblight: Jade Cleave DMG');
    expect(s.air).toBe(true);
    expect(go('basic')).toBe('Mid-air Attack - Foreclaimed Self Stage 1 DMG');
    expect(go('basic')).toBe('Mid-air Attack - Foreclaimed Self Stage 2 DMG');
    expect(go('basic')).toBe('Mid-air Plunging Attack - Foreclaimed Self DMG');
    expect(s.air).toBe(false);
    expect(go('skill')).toBe('Frostblight: Jade Cleave DMG');
    expect(go('skill')).toBe('Frostblight: Petalfall DMG');
    expect(s.air).toBe(false); // Petalfall lands her
    go('skill');
    s = { ...s, res: { ...s.res, frostheart: 300 } };
    expect(go('iai')).toBe('Basic Attack - Iai DMG');
    expect(s.air).toBe(true); // Iai is a dash: still in the air
    expect(go('basic')).toBe('Mid-air Attack - Foreclaimed Self Stage 1 DMG');
  });

  it('Hiyuki: Iai Stance (0 s) makes Basic the Iai strike while 100+ Frostheart is left; other moves end it', () => {
    const m = machineFor(char(H).id, data, 0);
    let s = m.press(m.initial(), 'liberation').state; // Inward Vision
    expect(m.press(s, 'stance').move.warn).toContain(`100 Frostheart (has ${FROSTHEART_VISION})`);
    s = { ...s, res: { ...s.res, frostheart: 250 } };
    const stance = m.press(s, 'stance');
    expect(stance.move).toMatchObject({ seconds: 0, rows: [], icon: 'E1' });
    expect(stance.move.warn).toBeUndefined();
    s = stance.state;
    const go = (b: string) => { const r = m.press(s, b); s = r.state; return r.move; };
    expect(go('basic')).toMatchObject({ label: 'Basic Attack - Iai', special: true, icon: 'A1' }); // 150 left
    expect(go('basic').label).toBe('Basic Attack - Iai'); // 50 left: stance ends
    expect(go('basic').label).toBe('Basic Attack - Foreclaimed Self Stage 1');
    s = m.press({ ...s, res: { ...s.res, frostheart: 300 } }, 'stance').state;
    go('skill');
    expect(go('basic').label).not.toBe('Basic Attack - Iai');
  });

  it('Hiyuki starts the fight with 1 Snowforged Blade (inherent), 3 at S2+ (the first Blade Liberation is the big one)', () => {
    expect(machineFor(char(H).id, data, 0).initial().res!.blades).toBe(1);
    const m = machineFor(char(H).id, data, 6);
    let s = m.initial();
    expect(s.res!.blades).toBe(3);
    s = m.press(s, 'liberation').state; // Inward Vision
    const blade = m.press(s, 'liberation');
    expect(blade.move.rows[0].bonus?.times).toBe(3);
    expect(blade.move.choice!.options).toEqual(['0', '1', '2', '3']);
    // and in a rotation, the build's sequence decides
    const b = team();
    b[char(H).id] = { ...b[char(H).id], sequence: 6 };
    const r = simulate({ steps: press(H, 'liberation', 'liberation') }, b, data);
    expect(r.moves[1].move.rows[0].bonus?.times).toBe(3);
  });

  it("S2: the first two Jade Cleave / Petalfall restore 50 more Frostheart", () => {
    const m = machineFor(char(H).id, data, 2);
    let s = m.press(m.initial(), 'liberation').state;
    s = m.press(s, 'skill').state;
    expect(s.res!.frostheart).toBe(FROSTHEART_VISION + FROSTHEART_SKILL + 50);
    s = m.press(s, 'skill').state;
    expect(s.res!.frostheart).toBe(Math.min(300, FROSTHEART_VISION + 2 * (FROSTHEART_SKILL + 50)));
  });

  it('sequence buffs time themselves from the sequence text (Hiyuki S4: 30s after her Skill)', () => {
    const b = team();
    b[char(H).id] = { ...b[char(H).id], sequence: 4 };
    const r = simulate({ steps: press(H, 'skill', 'basic') }, b, data);
    const lane = r.lanes.find((l) => /S4/.test(l.label))!;
    expect(lane.rule).toMatchObject({ on: ['skill'], seconds: 30 });
    expect(r.moves[0].buffs.some((x) => /S4/.test(x))).toBe(false);
    expect(r.moves[1].buffs.some((x) => /S4/.test(x))).toBe(true);
  });

  it('Negative Status buffs follow the rotation: "Inflicted X" from the infliction, "Target has X" while it is on', () => {
    // Freeze Frame: 12s after the wielder inflicts Glacio Chafe (Hiyuki's Inward Vision inflicts it)
    const b = team();
    b[char(H).id] = { ...b[char(H).id], weapon: { id: data.weapons.find((x) => x.name === 'Freeze Frame')!.id, rank: 1 } };
    const r = simulate({ steps: press(H, 'basic', 'liberation', 'basic') }, b, data);
    const lane = r.lanes.find((l) => /Freeze Frame/.test(l.label))!;
    expect(lane.rule).toMatchObject({ on: ['inflict:Glacio Chafe'], seconds: 12 });
    expect(r.moves[0].buffs.some((x) => /Freeze Frame/.test(x))).toBe(false);
    expect(r.moves[2].buffs.some((x) => /Freeze Frame/.test(x))).toBe(true);
    expect(lane.intervals[0][0]).toBe(r.moves[1].t);
    // Woodland Aria's Aero RES cut: only once Cartethyia's Aero Erosion is on the target
    const C = 'Cartethyia';
    const cb = { ...build(C), weapon: { id: data.weapons.find((x) => x.name === 'Woodland Aria')!.id, rank: 1 } };
    const rc = simulate({ steps: press(C, 'basic', 'basic', 'basic', 'basic', 'basic') }, { [char(C).id]: cb }, data);
    const has = rc.moves.map((m) => m.buffs.some((x) => /Target has Aero Erosion/.test(x)));
    expect(has[0]).toBe(false);
    expect(has.at(-1)).toBe(true);
    expect(rc.lanes.find((l) => /Target has Aero Erosion/.test(l.label))!.rule.whileOn).toEqual(['Aero Erosion']);
    // nobody who can inflict it: never up when they're all modelled (Chisa doesn't inflict Glacio Chafe), else a toggle
    const ff = { id: 'x', source: 'Freeze Frame R1', text: '', group: 'weapon', condition: { kind: 'toggle', label: 'Inflicted Glacio Chafe' }, mods: [] } as never;
    expect(timedRule(ff, char('Chisa'), data, build('Chisa'))).toEqual({ on: [], seconds: 0 });
    expect(timedRule(ff, { ...char('Chisa'), name: 'Nobody' }, data, build('Chisa'))).toBeUndefined();
  });

  it("Chisa: Unseen Snare from her first hit, then Havoc Bane (once every 2s) on anyone's hits; her DEF buff follows the stacks", () => {
    const C = 'Chisa';
    const b = { [char(C).id]: build(C, [H]), [char(H).id]: build(H, [C]) };
    const r = simulate({ steps: [...press(C, 'basic', 'basic', 'basic', 'basic', 'basic', 'basic', 'basic', 'basic'), ...press(H, 'basic', 'basic', 'basic', 'basic')] }, b, data);
    const bane = (i: number) => Number(r.moves[i].buffs.find((x) => x.includes('Havoc Bane stacks on the target'))?.match(/×(\d)/)?.[1] ?? 0);
    const snare = (i: number) => r.moves[i].buffs.some((x) => x.includes('Target has Unseen Snare'));
    expect(bane(0)).toBe(0);
    expect(snare(0)).toBe(false);
    expect(snare(1)).toBe(true);
    const counts = r.moves.map((_, i) => bane(i));
    expect(Math.max(...counts)).toBe(3); // Havoc Bane's limit
    // stacks only go up once every 2s
    const firstTwo = r.moves.find((_, i) => counts[i] >= 2)!.t;
    expect(firstTwo).toBeGreaterThanOrEqual(2);
    // Hiyuki's hits count for the team-wide DEF buff too
    expect(r.moves.filter((m) => m.char === char(H).id).every((m) => m.buffs.some((x) => /Havoc Bane stacks on the target ×[1-3]/.test(x)))).toBe(true);
  });

  it('stack buffs count their stacks from the moves (Lustrous Razor: +1 per Resonance Skill, max 3, 12s)', () => {
    const w = data.weapons.find((x) => x.name === 'Lustrous Razor')!;
    const user = data.characters.find((c) => c.weaponType === w.type && !hasKit(c.name))!;
    const b = { ...build(user.name), weapon: { id: w.id, rank: 1 } };
    const steps = (...bs: string[]) => bs.map((button) => ({ char: user.id, button }));
    const stacksIn = (r: ReturnType<typeof simulate>) => r.moves.map((m) => Number(m.buffs.find((x) => /Lustrous Razor/.test(x))?.match(/×(\d)/)?.[1] ?? 0));
    const r = simulate({ steps: steps('skill', 'skill', 'skill', 'skill', 'skill', 'basic') }, { [user.id]: b }, data);
    expect(stacksIn(r)).toEqual([0, 1, 2, 3, 3, 3]);
    // 12s with no Resonance Skill: the stacks are gone
    const late = simulate({ steps: [{ char: user.id, button: 'skill' }, { char: user.id, button: 'basic', seconds: 13 }, { char: user.id, button: 'basic' }] }, { [user.id]: b }, data);
    expect(stacksIn(late)).toEqual([0, 1, 0]);
  });

  it('a weapon with two buffs of different durations is two buffs (Freeze Frame: Glacio DMG 12s, team ATK 30s)', () => {
    const w = data.weapons.find((x) => x.name === 'Freeze Frame')!;
    const fx = weaponEffects(w, 1).filter((e) => e.condition);
    expect(fx.map((e) => timedRule(e, char(H), data, build(H))?.seconds)).toEqual([12, 30]);
  });

  it('every move lists the other buffs that counted (weapon, sets, teammates…)', () => {
    const r = simulate({ steps: press(H, 'basic') }, team(), data);
    expect(r.moves[0].always.length).toBeGreaterThan(0);
    expect(r.moves[0].always.some((b) => / R\d/.test(b))).toBe(true); // her weapon
  });

  it("weapon buffs time themselves from the weapon's text, and can start on either of two events", () => {
    const w = data.weapons.find((x) => x.name === 'The Last Dance')!;
    const user = data.characters.find((c) => c.weaponType === w.type)!;
    const b = { ...build(user.name), weapon: { id: w.id, rank: 1 } };
    const r = simulate({ steps: [{ char: user.id, button: 'basic' }, { char: user.id, button: 'liberation' }, { char: user.id, button: 'basic' }] }, { [user.id]: b }, data);
    const lane = r.lanes.find((l) => /The Last Dance/.test(l.label))!;
    expect(lane.rule.on).toEqual(['intro', 'liberation']);
    expect(r.moves[0].buffs.some((x) => /The Last Dance/.test(x))).toBe(false);
    expect(r.moves[2].buffs.some((x) => /The Last Dance/.test(x))).toBe(true);
  });

  it('Suisui S3: Drizzle Skill chains into Stage 4, which spends Kingfisher for +350 Floral Epistle and +20 Concerto', () => {
    const at = (seq: number) => {
      const m = machineFor(char(S).id, data, seq);
      let s = m.press(m.initial(), 'intro').state; // Drizzle Stance
      s = m.press(s, 'skill').state;
      const r = m.press(s, 'basic');
      return { row: r.move.rows[0].row, epistle: r.state.res!.epistle, concerto: r.move.concerto };
    };
    expect(at(0)).toEqual({ row: 'Basic Attack - Drizzle Stance Stage 1 DMG', epistle: 300, concerto: undefined });
    expect(at(3)).toEqual({ row: 'Basic Attack - Drizzle Stance Stage 4 DMG', epistle: 600, concerto: 20 });
  });

  it("Lucilla S6: Letting It Go gets one Remembrance stack per Photo spent", () => {
    const b = team();
    b[char(L).id] = { ...b[char(L).id], sequence: 6 };
    const hit = (photos: number) => {
      const steps: RotationStep[] = [...press(L, ...Array(photos).fill('skill')), ...press(L, 'liberation', 'basic')];
      const r = simulate({ steps }, b, data);
      return r.moves.at(-1)!.hits.find((h) => h.row.row === 'Letting It Go DMG')!.value;
    };
    // 1 Photo vs 3 Photos: Remembrance (+200% each) and the S4 ATK stacks both follow the Photos spent
    expect(hit(3) / hit(1)).toBeGreaterThan(2);
    const b5 = { ...b, [char(L).id]: { ...b[char(L).id], sequence: 5 } };
    const r5 = simulate({ steps: [...press(L, 'skill', 'skill', 'skill'), ...press(L, 'liberation', 'basic')] }, b5, data);
    expect(hit(3) / r5.moves.at(-1)!.hits.find((h) => h.row.row === 'Letting It Go DMG')!.value).toBeGreaterThan(2);
  });

  it("the Echo button hits with the build's main echo", () => {
    const echo = data.echoes.find((e) => e.name === 'Sentry Construct')!;
    const b = team();
    b[char(H).id] = { ...b[char(H).id], echoes: [{ echoId: echo.id, setId: echo.sets[0], main: { stat: 'critRate', value: 22 }, subs: [] }, null, null, null, null] };
    const r = simulate({ steps: press(H, 'echo') }, b, data);
    expect(r.moves[0].move.label).toBe('Echo Skill - Sentry Construct');
    expect(r.moves[0].damage).toBeGreaterThan(0);
    // and no echo: no damage, no warning
    const none = simulate({ steps: press(H, 'echo') }, team(), data);
    expect(none.moves[0].damage).toBe(0);
  });

  it('Glacio Chafe: stacks per move, Frostbind, Snow Rust, Film Roll and Snow Rust Glacio Bite', () => {
    const b = team();
    b[char(H).id] = { ...b[char(H).id], sequence: 6 };
    const steps: RotationStep[] = [
      ...press(S, 'skill', 'skill', 'skill', 'skill', 'basic', 'basic', 'basic', 'basic', 'skill'), // Zephyr Skill ×4 fills Cloud Breath → Awakening Spring
      { char: char(L).id, button: 'skill', swap: 'intro' }, ...press(L, 'liberation', 'basic'),
      { char: char(H).id, button: 'basic', swap: 'intro' }, ...press(H, 'heavy', 'liberation'),
    ];
    const r = simulate({ steps }, b, data);
    const ch = r.moves.filter((m) => m.chafe);
    expect(ch.length).toBeGreaterThan(4);
    // Lucilla's Film Roll adds 2 when Hiyuki inflicts (Intro: 1 + 2)
    const intro = r.moves.find((m) => m.char === char(H).id && m.move.kind === 'Intro')!;
    expect(intro.chafe!.inflicted).toBe(3);
    // Inward Vision at 10+ stacks triggers Frostbind
    const iv = r.moves.find((m) => /Inward Vision/.test(m.move.label))!;
    expect(iv.chafe!.frostbind).toBe(true);
    // Snow Rust 3 (all three inflicted), and Hiyuki's own Glacio Chafe adds Glacio Bite hits
    expect(intro.chafe!.snowRust).toBe(3);
    expect(intro.chafe!.bites).toBeGreaterThan(0);
    expect(intro.hits.some((h) => /Glacio Bite/.test(h.row.row))).toBe(true);
    // Suisui's and Lucilla's own Glacio Chafe off Hiyuki's field time adds no Glacio Bite
    expect(r.moves.filter((m) => m.char !== char(H).id).every((m) => !m.chafe?.bites)).toBe(true);
    // at S0 (Snow Rust 2 needs two inflicting Resonators) the multiplier is 102% instead of 590%
    const s0 = simulate({ steps }, team(), data).moves.find((m) => m.char === char(H).id && m.move.kind === 'Intro')!;
    const bite = (m: typeof intro) => m.hits.find((h) => h.row.row === SNOW_RUST_BITE)!.value;
    expect(bite(intro) / bite(s0)).toBeGreaterThan(5);
    // with Hiyuki in the team every new stack is a Glacio Bite hit at the multiplier of the stack limit (10: 203.77%)
    const own = intro.hits.filter((h) => h.row.row === 'Glacio Bite DMG');
    expect(own).toHaveLength(intro.chafe!.inflicted);
    expect(own.every((h) => h.status === 'Glacio Bite')).toBe(true);
  });

  it('weapons that restore Concerto on a Skill or Liberation count (Variation R5: +16 per Resonance Skill)', () => {
    const w = data.weapons.find((x) => x.name === 'Variation')!;
    const b = team();
    const plain = simulate({ steps: press(S, 'skill') }, b, data).moves[0].concerto;
    b[char(S).id] = { ...b[char(S).id], weapon: { id: w.id, rank: 5 } };
    expect(simulate({ steps: press(S, 'skill') }, b, data).moves[0].concerto).toBeCloseTo(plain + 16);
    const lull = data.weapons.find((x) => x.name === 'Lullaby')!;
    b[char(S).id] = { ...b[char(S).id], weapon: { id: lull.id, rank: 1 } };
    // +8 on Liberation, once every 20s
    const r = simulate({ steps: press(S, 'liberation', 'liberation') }, b, data);
    expect(r.moves[1].concerto - r.moves[0].concerto).toBeCloseTo(20);
  });
});

describe('Chisa, Ciaccona and Cartethyia machines (the owner\'s ToA floor 1 press list)', () => {
  const builds = () => Object.fromEntries(['Chisa', 'Ciaccona', 'Cartethyia'].map((n) => [char(n).id, defaultBuild(char(n).id)]));
  const steps: RotationStep[] = [
    ...press('Chisa', 'skill', 'basic', 'basic', 'basic', 'liberation', 'echo'), { char: char('Chisa').id, button: 'skill', option: 1 }, ...press('Chisa', 'basic', 'basic', 'basic'),
    { char: char('Ciaccona').id, button: 'basic', swap: 'intro' }, ...press('Ciaccona', 'basic', 'jump', 'basic', 'basic', 'basic', 'skill', 'heavy', 'liberation'),
    { char: char('Cartethyia').id, button: 'basic', swap: 'intro' },
    ...press('Cartethyia', 'basic', 'basic', 'skill', 'basic', 'liberation', 'skill', 'echo', 'jump', 'basic', 'basic', 'skill', 'basic', 'basic', 'basic', 'heavy', 'basic', 'liberation'),
  ];
  const r = simulate({ steps, freezeLiberation: true }, builds(), data);
  const labels = (name: string) => r.moves.filter((m) => m.char === char(name).id && m.via === 'press').map((m) => m.move.label);

  it('a swap-cancelled move still lands and takes no time; its cast Concerto counts, its hits’ Concerto comes after the Outro', () => {
    const ch = char('Chisa').id;
    const base = [...steps.slice(0, 9), { ...steps[9], cancel: true }, ...steps.slice(10)];
    const c = simulate({ steps: base, freezeLiberation: true }, builds(), data);
    const era = c.moves.find((m) => /Eradication/.test(m.move.label))!;
    expect(era.seconds).toBe(0);
    expect(era.damage).toBeGreaterThan(0);
    const outro = c.moves.find((m) => m.char === ch && m.move.kind === 'Outro')!;
    // Eradication's 45 Concerto Regen counts on cast; only its hits' 4.8 come late
    expect(outro.warn[0]).toMatch(/isn't full \(90\/100\)/);
    const withoutCancel = simulate({ steps, freezeLiberation: true }, builds(), data);
    expect(withoutCancel.time - c.time).toBeCloseTo(withoutCancel.moves.find((m) => /Eradication/.test(m.move.label))!.seconds, 6);
  });

  it('Chisa: Skill chains into Rending Lunge → Death Snip; Serrated Loop → Sawring - Blitz 2, 3 → Eradication', () => {
    expect(labels('Chisa')).toEqual([
      'Resonance Skill - Eye of Unraveling', 'Normal Attack - Rending Lunge', 'Normal Attack - Death Snip', 'Normal Attack - Death Snip Additional',
      'Resonance Liberation - Moment of Nihility', expect.stringMatching(/^Echo Skill/), 'Resonance Skill - Serrated Loop',
      'Sawring - Blitz Stage 2 + Discordance', 'Sawring - Blitz Stage 3 + Falltone', expect.stringMatching(/^Sawring - Eradication \(\d+ Ring of Chainsaw spent\)$/),
    ]);
    // Ring of Chainsaw from the game data per hit: 92 by the forced Serrated Loop (the game had 100)
    expect(r.moves.find((m) => /Serrated Loop/.test(m.move.label))!.warn).toEqual(['Serrated Loop needs 100 Ring of Chainsaw (has 92)']);
    // Eradication: Ring spent (Blitz 2, 3 with Discordance, Falltone) × 2.2 in Woven Myriad - Convergence (after her Liberation)
    const era = r.moves.find((m) => /Eradication/.test(m.move.label))!;
    expect(era.move.rows[0].bonus).toEqual({ row: 'Bonus DMG Multiplier per Ring of Chainsaw', times: 101 }); // 46 spent
    expect(era.move.levels).toEqual({ 'c.chisa.conv': 1 });
  });

  it('Ciaccona: Intro → Stage 3, Stage 4, jump, Mid-air 1-2 → Stage 4; 3 Musical Essence → Quadruple Downbeat; Recital Tonic on the switch', () => {
    expect(labels('Ciaccona')).toEqual([
      'Normal Attack - Stage 3', 'Normal Attack - Stage 4', 'Jump', 'Mid-air Attack Stage 1', 'Mid-air Attack Stage 2',
      'Normal Attack - Stage 4', 'Resonance Skill - Harmonic Allegro', 'Forte Circuit - Quadruple Downbeat', 'Resonance Liberation - Improvised Symphonic Poem Skill',
    ]);
    const lib = r.moves.find((m) => /Improvised Symphonic Poem/.test(m.move.label))!;
    expect(lib.concerto).toBe(100);
    expect(r.moves.find((m) => m.char === char('Ciaccona').id && m.move.kind === 'Outro')!.move.rows.map((x) => x.row)).toContain('Symphonic Poem: Tonic DMG');
  });

  it("Cartethyia: Sword Shadows recalled by her plunge, Fleurdelys' moves, Blade of Howling Squall at 120 Conviction", () => {
    const l = labels('Cartethyia');
    // Intro → Stage 2; Intro, Stage 4 and Skill summoned all 3 Sword Shadows (owner: "I did 2, 3, 4")
    expect(l).toEqual([
      'Basic Attack - Cartethyia Stage 2', 'Basic Attack - Cartethyia Stage 3', 'Basic Attack - Cartethyia Stage 4', 'Resonance Skill - Cartethyia',
      'Mid-air Attack - Cartethyia (3 Sword Shadows recalled)',
      "Resonance Liberation - A Knight's Heartfelt Prayers", "Resonance Skill - Sword to Answer Waves' Call", expect.stringMatching(/^Echo Skill/), 'Jump',
      'Mid-air Attack - Fleurdelys Stage 1', 'Mid-air Attack - Fleurdelys Stage 2', 'Resonance Skill - May Tempest Break the Tides',
      'Basic Attack - Fleurdelys Stage 3', 'Basic Attack - Fleurdelys Stage 4', 'Basic Attack - Fleurdelys Stage 5', 'Heavy Attack - Fleurdelys',
      'Enhanced Heavy Attack - Fleurdelys', 'Resonance Liberation - Blade of Howling Squall',
    ]);
    // A Knight's Heartfelt Prayers has no damage row but costs its 125 Energy and gives its 20 Concerto
    const prayers = r.moves.find((m) => /Heartfelt Prayers/.test(m.move.label))!;
    expect(prayers.energy).toBe(0);
    expect(prayers.concerto - r.moves[r.moves.indexOf(prayers) - 1].concerto).toBeCloseTo(20);
    expect(r.moves.filter((m) => m.char === char('Cartethyia').id).flatMap((m) => m.warn)).toEqual([]);
  });
});

describe('Qingxiao and Hsin machines (from the kit text)', () => {
  const run = (name: string, buttons: string[], conditions: Record<string, number> = {}) => {
    const id = char(name).id;
    const r = simulate({ steps: buttons.map((button) => ({ char: id, button })), freezeLiberation: true }, { [id]: { ...defaultBuild(id), conditions } }, data);
    const m = machineFor(id, data, 0, conditions);
    return { r, labels: r.moves.filter((x) => x.via === 'press').map((x) => x.move.label), gauge: (i: number) => Object.fromEntries((m.gauges?.(r.states[i].get(id)!) ?? []).map((g) => [g.label, Math.round(g.value)])) };
  };

  it('Qingxiao: Stringblade fills Qin Heart (1, 4) and Sword Cadence (2, 3) from the data, doubled by Heaven’s Clarity; Heavy → Ephemeral Transcendence → Heaven’s Reckoning', () => {
    // the Intro leaves her in the air: Skill there is Mid-air Stage 3, landing into Stringblade Stage 3
    const q = run('Qingxiao', ['intro', 'skill', 'basic', 'basic', 'basic', 'skill', 'basic', 'basic', 'basic', 'basic', 'heavy', 'basic', 'basic', 'basic', 'basic', 'heavy', 'liberation']);
    expect(q.labels[1]).toBe('Mid-air Attack - Stringblade Stage 3'); // Skill in the air
    expect(q.labels[2]).toBe('Basic Attack - Stringblade Stage 3'); // after landing
    expect(q.labels[5]).toBe('Resonance Skill - Severing Note: Judgement');
    expect(q.labels[6]).toBe('Basic Attack - Stringblade Stage 4'); // Judgement chains into Stage 4
    expect(q.labels[10]).toBe('Heavy Attack - Stringblade');
    expect(q.gauge(14)).toEqual({ 'Heart Sword Intent': 100 });
    expect(q.labels[15]).toMatch(/Heaven's Reckoning/);
    const hr = q.r.moves.find((m) => /Heaven's Reckoning/.test(m.move.label))!;
    expect(hr.move.levels).toEqual({ 'c.qing.hr': 1 }); // Heavy Attack - Stringblade was cast with Heaven's Clarity
    expect(q.r.moves.filter((m) => m.via === 'press').flatMap((m) => m.warn)).toEqual([]);
    expect(q.r.moves.at(-1)!.concerto).toBe(100);
  });

  it('Qingxiao, Prydwen’s rotation: her Intro leaves her in the air (Mid-air 1-3, landing into Stage 3), Stage 4, Judgement, Heavy with full gauges', () => {
    const q = run('Qingxiao', ['intro', 'basic', 'basic', 'basic', 'basic', 'basic', 'skill', 'heavy', 'basic', 'basic', 'basic', 'basic', 'heavy', 'liberation']);
    expect(q.labels.slice(1, 8)).toEqual(['Mid-air Attack - Stringblade Stage 1', 'Mid-air Attack - Stringblade Stage 2', 'Mid-air Attack - Stringblade Stage 3',
      'Basic Attack - Stringblade Stage 3', 'Basic Attack - Stringblade Stage 4', 'Resonance Skill - Severing Note: Judgement', 'Heavy Attack - Stringblade']);
    expect(q.r.moves.filter((m) => m.via === 'press').flatMap((m) => m.warn)).toEqual([]);
  });

  it('Qingxiao: Severing Note during Stage 2 is Ascendant; a Heavy without full gauges warns', () => {
    expect(run('Qingxiao', ['basic', 'basic', 'skill']).labels[2]).toBe('Resonance Skill - Severing Note: Ascendant');
    expect(run('Qingxiao', ['heavy']).r.moves[0].warn[0]).toMatch(/needs full Qin Heart and Sword Cadence/);
  });

  it('Hsin (Electro Flare): Realm Wanderer at 100 Answering Heart unlocks Formshift; the Heartlock collapse gives +150 Illumining Heart; Pillars Aligned → Dominion → Beholding → Pillars Across Heaven', () => {
    const h = run('Hsin', ['intro', 'basic', 'skill', 'basic', 'basic', 'basic', 'heavy', 'liberation', 'basic', 'basic', 'skill', 'skill', 'skill', 'basic', 'basic', 'basic', 'basic', 'heavy', 'liberation']);
    expect(h.labels[1]).toBe('Basic Attack - Answering Form Stage 4'); // Electro Flare Intro chains into Stage 4
    expect(h.labels[6]).toBe('Heavy Attack - Answering Form: Realm Wanderer');
    expect(h.labels[7]).toBe('Resonance Liberation - Formshift');
    expect(h.gauge(9)).toEqual({ 'Illumining Heart': 30 + 30 + 150 });
    expect(h.labels[12]).toBe('Resonance Skill - Illumining Form: Pillars Aligned');
    expect(h.labels.slice(13, 17)).toEqual([1, 2, 3, 4].map((n) => `Basic Attack - Illumining Form: Pillars Aligned Stage ${n}`));
    expect(h.labels[17]).toBe('Heavy Attack - Illumining Form: Beholding All Horizons');
    expect(h.labels[18]).toBe('Resonance Liberation - Pillars Across Heaven');
    expect(h.r.moves.filter((m) => m.via === 'press').flatMap((m) => m.warn).filter((w) => !/Energy/.test(w))).toEqual([]);
  });

  it('Hsin (Unison): her Intro chains into Stage 3 and uses the Unison row', () => {
    const h = run('Hsin', ['intro', 'basic'], { 'c.hsin.mode': 1 });
    expect(h.r.moves[0].move.rows[0].row).toBe('Intro Skill - Answering Form DMG in Resonance Mode - Unison');
    expect(h.labels[1]).toBe('Basic Attack - Answering Form Stage 3');
  });

  it('Resonance Energy: "Resonance Energy Cost" rows count as costs, and a max of 0 holds nothing', () => {
    expect(maxEnergyOf(char('Mornye'))).toBe(175);
    expect(maxEnergyOf(char('Lynae'))).toBe(125);
    expect(maxEnergyOf(char('Lucilla'))).toBe(0); // "Lucilla holds up to 0 Resonance Energy"
    const r = simulate({ steps: [...press(L, 'basic', 'basic', 'skill')] }, team(), data);
    expect(r.moves.every((m) => m.energy === 0)).toBe(true);
  });

  it('Hsin at S2 enters the fight with 100 Answering Heart', () => {
    expect(machineFor(char('Hsin').id, data, 1).initial().res!.answer).toBe(0);
    expect(machineFor(char('Hsin').id, data, 2).initial().res!.answer).toBe(100);
  });
});

describe('Qingxiao team (Denia, Mornye) and Hsin teams (Suoming, Lily, Rover: Electro) machines, from the kit text', () => {
  const builds = (names: string[], extra: Record<string, Partial<Build>> = {}) => Object.fromEntries(names.map((n) => {
    const id = char(n).id;
    const b = defaultBuild(id);
    return [id, { ...b, ...extra[n], conditions: { ...b.conditions, ...extra[n]?.conditions } }];
  }));
  const go = (names: string[], steps: RotationStep[], extra: Record<string, Partial<Build>> = {}) => {
    const r = simulate({ steps, freezeLiberation: true }, builds(names, extra), data);
    const pressed = r.moves.filter((m) => m.via === 'press');
    const res = (i: number, name: string) => r.states[i].get(char(name).id)!.res!;
    return { r, labels: pressed.map((m) => m.move.label), pressed, res };
  };
  const solo = (name: string, buttons: (string | [string, number])[], seq = 0) =>
    go([name], buttons.map((b) => (typeof b === 'string' ? { char: char(name).id, button: b } : { char: char(name).id, button: b[0], option: b[1] })), { [name]: { sequence: seq } });

  it('Denia: Final Act - Stagecraft → Breakdown Form; Banish Stage 2 spends the Dark Cores (+40 Conformal Charge); Final Act - Breakdown at 100 with its Erosion Field', () => {
    const d = solo('Denia', ['basic', 'basic', 'basic', 'basic', 'skill', 'liberation', 'basic', 'basic', 'basic', 'basic', 'skill', 'skill', 'basic', 'basic', 'basic', 'basic', 'liberation']);
    // Void Particle from the data: Stage 1-4 = 4, 8, 9, 30 on top of 20 when entering combat; Phantom Bubble +25
    expect(d.res(3, 'Denia').void).toBe(20 + 4 + 8 + 9 + 30);
    expect(d.res(4, 'Denia').void).toBe(96);
    expect(d.labels[6]).toBe('Basic Attack - Breakdown Form Stage 1');
    // with Void Particle, Conformal Charge comes twice as fast (Stage 1: 3 → 6) and the hit gets +50%
    expect(d.res(6, 'Denia').charge).toBe(6);
    expect(d.pressed[6].move.levels).toEqual({ 'c.den.breakdown': 1, 'c.den.void': 1 });
    expect(d.labels[10]).toBe('Resonance Skill - Banish - Breakdown Form Stage 1');
    expect(d.labels[11]).toBe('Banish - Breakdown Form Stage 2 (2 Dark Cores)');
    expect(d.pressed[11].move.levels!['c.den.cores']).toBe(2);
    expect(d.res(11, 'Denia')).toMatchObject({ cores: 0, charge: 100 });
    const fa = d.pressed[16];
    expect(fa.move.label).toMatch(/Final Act - Breakdown Form \+ Erosion Field ×7/);
    expect(fa.move.rows[1]).toMatchObject({ skillKind: 'Forte', row: 'Erosion Field DMG per tick', times: 7 });
    expect(d.pressed.flatMap((m) => m.warn)).toEqual([]);
    expect(fa.concerto).toBe(100);
    expect(d.r.states[16].get(char('Denia').id)!.form).toBe('stage');
  });

  it('Denia: Banish Stage 2 is Liberation DMG with Concerto and Energy (build.ts stand-in), +150% multiplier per Dark Core', () => {
    const row = char('Denia').skills.find((s) => s.kind === 'Skill')!.rows.find((x) => x.label === 'Banish - Breakdown Form Stage 2 DMG')!;
    expect(row.hits![0]).toMatchObject({ dmgType: 'Liberation', concerto: 14.7, energy: 2.35 });
    const id = char('Denia').id;
    const zone = (cores: number) => computeDamage({ ...defaultBuild(id), conditions: { 'c.den.cores': cores } }, data, { only: { skillKind: 'Skill', row: 'Banish - Breakdown Form Stage 2 DMG' } }).hits[0].zones.multBonus;
    expect(zone(1)).toBe(150);
    expect(zone(3)).toBe(450);
  });

  it('Denia S3: 5 Dark Cores and 100 Void Particle to start; Final Act - Breakdown Form restores 30 Concerto', () => {
    expect(machineFor(char('Denia').id, data, 3).initial().res).toMatchObject({ cores: 5, void: 100 });
    const d = solo('Denia', ['liberation', 'basic', 'basic', 'basic', 'basic', 'skill', 'skill', 'liberation'], 3);
    expect(d.pressed[7].move.concerto).toBe(30);
  });

  it('Mornye: Basic 1-4 → Geopotential Shift + Syntony Field → Wide Field Observation Mode; Stage 3 +20 Concerto once; Inversion at 100 Relative Momentum', () => {
    const m = solo('Mornye', ['basic', 'basic', 'basic', 'basic', 'heavy', 'basic', 'basic', 'basic', 'skill', 'heavy', 'basic', 'basic', 'basic', 'liberation']);
    expect(m.labels[4]).toBe('Heavy Attack - Geopotential Shift + Syntony Field');
    expect(m.labels[5]).toBe('Basic Attack - Wide Field Observation Mode Stage 1');
    expect(m.pressed[7].move.concerto).toBe(20);
    expect(m.pressed[12].move.concerto).toBeUndefined(); // once per mode
    expect(m.labels[9]).toBe('Heavy Attack - Inversion');
    expect(m.pressed.flatMap((x) => x.warn)).toEqual([]);
  });

  it('Mornye: Expectation Error deals no damage unless parried (Optimal Solution); her Intro enters Wide Field Observation Mode with a Syntony Field and +20 Concerto', () => {
    const m = solo('Mornye', ['skill', ['skill', 1], 'intro', 'basic']);
    expect(m.labels[0]).toBe('Resonance Skill - Expectation Error');
    expect(m.pressed[0].damage).toBe(0);
    expect(m.labels[1]).toBe('Resonance Skill - Optimal Solution');
    expect(m.pressed[2].move.rows.map((x) => x.row)).toEqual(['Skill DMG', 'Syntony Field DMG']);
    expect(m.pressed[2].move.concerto).toBe(20);
    expect(m.labels[3]).toBe('Basic Attack - Wide Field Observation Mode Stage 1');
  });

  it('Suoming: 800 Delusion → Sealed Delusion (Deep Mind) → Unforsaken Mind → Engraved Heart (+40 Concerto, Awakened Mind)', () => {
    const s = solo('Suoming', ['basic', 'basic', 'basic', 'basic', 'basic', 'basic', 'skill', 'basic', 'basic', 'basic', 'basic', 'heavy', 'heavy', 'liberation', 'skill', 'basic']);
    // Delusion from the data: Stage 1-3 = 120, 160, 180
    expect(s.res(2, 'Suoming').delusion).toBe(460);
    expect(s.labels[6]).toBe('Resonance Skill - Furled Canopy: Sealed Delusion');
    expect(s.labels[7]).toBe('Basic Attack - Unfurled Canopy Stage 1');
    expect(s.labels[11]).toBe('Basic Attack - Unfurled Canopy Stage 1-2 (held)'); // held from the start
    expect(s.labels[12]).toBe('Basic Attack - Unfurled Canopy: Whirling Thunder Stage 1'); // held after Stage 2
    expect(s.res(13, 'Suoming').unison).toBe(1);
    expect(s.labels[14]).toBe('Resonance Skill - Unfurled Canopy: Unforsaken Mind');
    expect(s.labels[15]).toBe('Basic Attack - Umbral Canopy: Engraved Heart');
    expect(moveResources(char('Suoming'), s.pressed[15].move).concerto).toBeCloseTo(40); // its Concerto Regen row
    expect(s.r.states[15].get(char('Suoming').id)!.form).toBe('awake');
  });

  it("Unison: Suoming switches out after her Liberation without full Concerto: her Outro (+ Thunder Crests) and Hsin's Manifold Unison Intro; she keeps her Concerto", () => {
    const S = char('Suoming').id, H = char('Hsin').id;
    const steps: RotationStep[] = [...['intro', 'liberation'].map((button) => ({ char: S, button })), { char: H, button: 'basic' }];
    const t = go(['Suoming', 'Hsin', 'Lily'], steps, { Hsin: { conditions: { 'c.hsin.mode': 1 } } });
    const swap = t.r.moves.filter((m) => m.via === 'swap');
    expect(swap.map((m) => m.move.label)).toEqual(['Outro Skill - Canopy Rumble + Thunder Crest ×6', 'Intro Skill - Answering Form: Manifold Unison']);
    expect(swap[0].warn).toEqual([]);
    const before = t.pressed[1].concerto;
    expect(before).toBeLessThan(100);
    expect(swap[0].concerto).toBe(before);
    expect(t.r.states[2].get(S)!.res!.unison).toBe(0);
    // Hsin's Unison Response leaves her Source Intent: her next Intro without one is Manifold Unison too
    expect(t.r.states[2].get(H)!.res!.intent).toBe(1);
  });

  it('Suoming: Rift Cleaver with Unison is Seal Master: spends Unison and 20 Concerto; Unfurled Canopy +5 Concerto, Stage 4 → Stage 2', () => {
    const s = solo('Suoming', ['intro', 'liberation', 'skill', 'basic', 'basic', 'basic']);
    expect(s.pressed[2].move.spendConcerto).toBe(20);
    expect(s.res(2, 'Suoming')).toMatchObject({ unison: 0, seal: 1 });
    expect(s.labels[3]).toBe('Basic Attack - Unfurled Canopy Stage 3'); // Rift Cleaver in Deep Mind → Stage 3
    expect(s.labels[5]).toBe('Basic Attack - Unfurled Canopy Stage 2'); // Stage 4 → Stage 2
    expect(s.pressed[3].move.concerto).toBe(5);
    expect(s.pressed[3].move.levels).toEqual({ 'c.suo.seal': 1, 'c.suo.sealcd': 1, 'c.suo.s6cd': 1 });
  });

  it('Lily: Basic 1-4 + Nightmare Blend fill Dream Perfume → Woven Phantasm + its End; Liberation, then Eternal Bloom', () => {
    const l = solo('Lily', ['basic', 'basic', 'basic', 'basic', 'skill', 'heavy', 'liberation', 'intro', 'basic']);
    expect(l.res(4, 'Lily').perfume).toBe(300); // 49 + 88 + 0 + 112 + 130, capped
    expect(l.labels[5]).toBe("Heavy Attack - Woven Phantasm + Phantasm's End");
    expect(l.pressed[5].move.concerto).toBe(55);
    expect(l.pressed[6].concerto).toBe(100);
    expect(l.labels[7]).toBe('Intro Skill - Eternal Bloom');
    expect(l.labels[8]).toBe('Basic Attack Stage 3');
    expect(l.pressed.flatMap((x) => x.warn)).toEqual([]);
  });

  it('Rover: Electro: Electric Surge from the data (÷100) → held Overshock spends 60 Concerto for Apex Resonance; Thrum of All Sounds + Thunder Bane; the Outro ends it', () => {
    const basics = ['basic', 'basic', 'basic', 'basic', 'skill', 'basic'];
    const r = solo('Rover: Electro', [...basics, ...basics, 'basic', 'basic', 'basic', 'hold', 'skill', 'hold', 'skill', 'hold', 'skill']);
    expect(r.res(0, 'Rover: Electro').surge).toBeCloseTo(6.12);
    expect(r.labels[5]).toBe('Basic Attack - Repel');
    expect(r.labels[15]).toBe('Resonance Skill - Overshock (held → Apex Resonance)');
    expect(r.pressed[15].warn).toEqual([]);
    expect(r.pressed[15].concerto).toBeLessThan(r.pressed[14].concerto);
    expect(r.labels[16]).toBe('Resonance Skill - Thrum of All Sounds: Spectro Stage 1 + Thunder Bane');
    expect(r.labels[17]).toMatch(/Thrum of All Sounds: Aero \+/);
    expect(r.labels[18]).toMatch(/Havoc Mid-air Attack Stage 1/);
    expect(r.labels[19]).toMatch(/Aero Plunging Attack/);
    expect(r.labels[20]).toMatch(/Silencing Blade/);
    expect(r.pressed[16].move.levels).toEqual({ 'c.rove.regression': 1 });
    const m = machineFor(char('Rover: Electro').id, data);
    expect(m.press(r.r.states[20].get(char('Rover: Electro').id)!, 'outro').state.res!.apex).toBe(0);
  });

  it('Rover: Electro: a held Overshock without 120 Electric Surge and 60 Concerto warns', () => {
    const r = solo('Rover: Electro', ['hold']);
    expect(r.pressed[0].warn).toEqual(expect.arrayContaining(['Overshock needs 120 Electric Surge (has 0)', 'Not enough Concerto (0 / 60)']));
  });
});

describe('Tune Break: Shifting → Interfered, responses, Strain stacks (rotation/tune.ts)', () => {
  const builds = (names: string[], extra: Record<string, Partial<Build>> = {}) => Object.fromEntries(names.map((n) => {
    const id = char(n).id;
    const b = { ...defaultBuild(id), enemy: { level: 100, res: uniformRes(0) } };
    return [id, { ...b, ...extra[n], conditions: { ...b.conditions, ...extra[n]?.conditions } }];
  }));
  const step = (name: string, button: string): RotationStep => ({ char: char(name).id, button });
  const RUPTURE = ['Aemeath', 'Lynae', 'Mornye'];
  const TR = { Aemeath: { conditions: { 'c.aem.mode': 1 } }, Lynae: { conditions: { 'c.lyn.mode': 0 } } };

  it('every Tune Break Resonator gets the Tune Break button (0 damage, the tuneBreak event)', () => {
    for (const n of [...RUPTURE, 'Qingxiao', 'Denia']) {
      const m = machineFor(char(n).id, data);
      expect(m.buttons.map((b) => b.id), n).toContain('tuneBreak');
      const { move } = m.press(m.initial(), 'tuneBreak');
      expect(move.rows).toEqual([]);
      expect(move.events).toContain('tuneBreak');
    }
  });

  it('Tune Rupture: Lynae’s Intro inflicts Shifting; a Tune Break → Interfered and the three responses hit once per 8s', () => {
    const r = simulate({ steps: [step('Lynae', 'intro'), step('Lynae', 'tuneBreak'), step('Lynae', 'tuneBreak')], freezeLiberation: true }, builds(RUPTURE, TR), data);
    const tb = r.moves.filter((m) => m.move.events.includes('tuneBreak'));
    const rows = tb[0].hits.map((h) => h.row.row).sort();
    expect(rows).toEqual(['Tune Rupture Response - Particle Jet DMG', 'Tune Rupture Response - Spectral Analysis DMG', 'Tune Rupture Response - Starburst DMG']);
    expect(tb[0].hits.every((h) => h.value > 0)).toBe(true);
    // the second Tune Break: no Shifting left on the target, no responses
    expect(tb[1].hits).toEqual([]);
    // each response counts for whoever dealt it
    for (const n of RUPTURE) expect(r.byChar[char(n).id], n).toBeGreaterThan(0);
  });

  it('Aemeath in Fusion Burst mode doesn’t respond; Tune Rupture DMG doesn’t crit unless S6 gives it a fixed rate', () => {
    const fb = simulate({ steps: [step('Lynae', 'intro'), step('Lynae', 'tuneBreak')], freezeLiberation: true }, builds(RUPTURE, { ...TR, Aemeath: { conditions: { 'c.aem.mode': 0 } } }), data);
    expect(fb.moves[1].hits.map((h) => h.row.row)).not.toContain('Tune Rupture Response - Starburst DMG');
    const jet = (seq: number) => {
      const b = builds(['Aemeath'], { Aemeath: { sequence: seq, conditions: { 'c.aem.mode': 1 } } })[char('Aemeath').id];
      return computeDamage(b, data, { only: { skillKind: 'Forte', row: 'Tune Rupture Response - Starburst DMG' } }).hits[0];
    };
    expect(jet(0).zones.critRate).toBe(0);
    expect(jet(0).avg).toBeCloseTo(jet(0).nonCrit, 6);
    expect(jet(6).zones.critRate).toBe(80);
    expect(jet(6).zones.critDmg).toBe(275);
  });

  it('Tune Strain: stacks up to one per Strain responder; Qingxiao’s Gathered Mind adds one; Mindlock counts', () => {
    const team = ['Qingxiao', 'Denia', 'Mornye'];
    const ts = { Denia: { conditions: { 'c.den.mode': 1 } } };
    const r = simulate({ steps: [step('Qingxiao', 'skill'), step('Qingxiao', 'tuneBreak'), step('Qingxiao', 'skill'), step('Qingxiao', 'tuneBreak'), step('Qingxiao', 'skill')], freezeLiberation: true }, builds(team, ts), data);
    // the Strain response counts per stack on the target: Qingxiao's last Skill has it at the limit (3: all three respond)
    const last = r.moves.at(-1)!;
    expect(last.buffs.join(' ')).toMatch(/Responding to Tune Strain/);
    const first = r.moves[0];
    expect(first.buffs.join(' ')).not.toMatch(/Responding to Tune Strain/);
    expect(last.damage).toBeGreaterThan(first.damage);
  });
});

describe('Prydwen team rotations (steady state: everyone starts with full Concerto)', () => {
  const team = (names: string[], cond: Record<string, Record<string, number>>, seq: Record<string, number> = {}) => Object.fromEntries(names.map((n) => {
    const b = { ...defaultBuild(char(n).id), enemy: { level: 100, res: uniformRes(0) }, sequence: seq[n] ?? 0, team: names.filter((x) => x !== n).map(mate) };
    return [b.characterId, { ...b, conditions: { ...b.conditions, ...cond[n] } }];
  }));
  const p = (n: string, ...bs: string[]): RotationStep[] => bs.map((button) => ({ char: char(n).id, button }));
  const of = (r: ReturnType<typeof simulate>, n: string) => r.moves.filter((m) => m.char === char(n).id);
  const pressed = (r: ReturnType<typeof simulate>, n: string) => of(r, n).filter((m) => m.via === 'press');

  // Aemeath: opener Skill (Form Switch → Mech 1), Mech 2, 3; Mornye: loop; Lynae: standard; Aemeath: standard loop
  const RUPTURE = [
    ...p('Aemeath', 'skill', 'basic', 'basic'),
    ...p('Mornye', 'basic', 'basic', 'basic', 'skill', 'heavy', 'liberation'),
    ...p('Lynae', 'skill', 'liberation', 'heavy', 'jump', 'jump', 'jump', 'basic', 'tuneBreak'),
    ...p('Aemeath', 'jump', 'liberation', 'basic', 'basic', 'basic', 'skill', 'basic', 'basic', 'basic', 'skill', 'heavy', 'skill'),
  ];
  const ruptureTeam = (seq: Record<string, number> = {}) => team(['Aemeath', 'Lynae', 'Mornye'], { Aemeath: { 'c.aem.mode': 1 }, Lynae: { 'c.lyn.mode': 0 } }, seq);

  it('Aemeath / Lynae / Mornye: every move as Prydwen lists it, no warnings, Concerto for every switch', () => {
    const r = simulate({ steps: RUPTURE, freezeLiberation: true, fullConcerto: true }, ruptureTeam(), data);
    expect(r.moves.flatMap((m) => m.warn)).toEqual([]);
    expect(pressed(r, 'Lynae').map((m) => m.move.label)).toEqual(['Resonance Skill - Lynae-Style Palettes', 'Resonance Liberation - Prismatic Overblast',
      'Basic Attack - Spark Collision Lv. 3', 'Basic Attack - Polychrome Leap 1', 'Basic Attack - Polychrome Leap 2', 'Basic Attack - Polychrome Leap 3',
      'Basic Attack - Visual Impact', 'Tune Break']);
    expect(pressed(r, 'Aemeath').slice(3).map((m) => m.move.label)).toEqual(['Jump', 'Resonance Liberation - Heavenfall Edict: Overdrive',
      'Basic Attack - Mech Stage 2', 'Basic Attack - Mech Stage 3', 'Basic Attack - Mech Stage 4', 'Forte Circuit - Seraphic Duet: Encore',
      'Basic Attack - Aemeath Stage 2', 'Basic Attack - Aemeath Stage 3', 'Basic Attack - Aemeath Stage 4', 'Forte Circuit - Seraphic Duet: Overture',
      'Heavy Attack - Mech Charged II', 'Resonance Liberation - Heavenfall Edict: Finale']);
    // the switches: Aemeath → Mornye → Lynae → Aemeath, each with an Outro and an Intro
    expect(r.moves.filter((m) => m.via === 'swap').map((m) => m.move.kind)).toEqual(['Outro', 'Intro', 'Outro', 'Intro', 'Outro', 'Intro']);
    expect(of(r, 'Aemeath').at(-1)!.concerto).toBe(100);
  });

  it('…Synchronization Rate: Encore at 159, Overture at 105, Charged II in Instant Response → 200, Finale empties both rates', () => {
    const r = simulate({ steps: RUPTURE, freezeLiberation: true, fullConcerto: true }, ruptureTeam(), data);
    const sync = (label: RegExp) => { const i = r.moves.findIndex((m) => label.test(m.move.label)); return r.states[r.moves[i - 1].step].get(char('Aemeath').id)!.res!; };
    expect(sync(/Encore/).sync).toBeCloseTo(158.69, 1);
    expect(sync(/Overture/).sync).toBeCloseTo(105.1, 1);
    expect(sync(/Charged II/)).toMatchObject({ rate: 4, instant: 1 });
    expect(sync(/Finale/)).toMatchObject({ sync: 200, rate: 4 });
  });

  it('…Tune: Lynae’s Visual Impact → Tune Break: three responses; both Duets deal their Tune Rupture instances with the Trail; Visual Impact’s Tune Break Boost reaches Aemeath', () => {
    const r = simulate({ steps: RUPTURE, freezeLiberation: true, fullConcerto: true }, ruptureTeam(), data);
    const tb = r.moves.find((m) => m.move.label === 'Tune Break')!;
    expect(tb.hits.map((h) => h.row.row).sort()).toEqual(['Tune Rupture Response - Particle Jet DMG', 'Tune Rupture Response - Spectral Analysis DMG', 'Tune Rupture Response - Starburst DMG']);
    const duets = r.moves.filter((m) => /Seraphic Duet/.test(m.move.label));
    for (const d of duets) expect(d.hits.find((h) => h.row.row === 'Seraphic Duet Bonus DMG (Per Instance)')?.row.times).toBe(15); // Stardust Resonance: 5 + 10
    // Overdrive keeps the Trail for the first Duet: both remove 30 stacks
    expect(duets[0].hits.at(-1)!.value).toBeCloseTo(duets[1].hits.at(-1)!.value, -2);
    expect(of(r, 'Aemeath').find((m) => /Overdrive/.test(m.move.label))!.buffs.join(' ')).toMatch(/Visual Impact/);
  });

  // Qingxiao / Denia / Mornye: Mornye's opener, Denia's standard rotation (Tune Break at the end), Qingxiao's standard
  const STRAIN = [
    ...p('Mornye', 'basic', 'basic', 'basic', 'heavy', 'basic', 'basic', 'basic', 'skill', 'heavy', 'liberation'),
    ...p('Denia', 'basic', 'skill', 'liberation', 'basic', 'basic', 'jump', 'basic', 'basic', 'skill', 'skill', 'liberation', 'tuneBreak'),
    ...p('Qingxiao', 'basic', 'basic', 'basic', 'basic', 'basic', 'skill', 'heavy', 'basic', 'basic', 'basic', 'basic', 'heavy', 'tuneBreak', 'liberation'),
  ];
  const strainTeam = () => team(['Qingxiao', 'Denia', 'Mornye'], { Denia: { 'c.den.mode': 1 } });

  it('Qingxiao / Denia / Mornye: every move as Prydwen lists it, no warnings', () => {
    const r = simulate({ steps: STRAIN, freezeLiberation: true, fullConcerto: true }, strainTeam(), data);
    expect(r.moves.flatMap((m) => m.warn)).toEqual([]);
    expect(pressed(r, 'Mornye').map((m) => m.move.label)).toEqual(['Basic Attack Stage 1', 'Basic Attack Stage 2', 'Basic Attack Stage 3',
      'Heavy Attack - Geopotential Shift + Syntony Field', 'Basic Attack - Wide Field Observation Mode Stage 1', 'Basic Attack - Wide Field Observation Mode Stage 2',
      'Basic Attack - Wide Field Observation Mode Stage 3', 'Resonance Skill - Distributed Array', 'Heavy Attack - Inversion', 'Resonance Liberation - Critical Protocol']);
    expect(pressed(r, 'Denia').map((m) => m.move.label).slice(0, 9)).toEqual(['Basic Attack - Stagecraft Form Stage 4', 'Resonance Skill - Phantom Bubble - Stagecraft Form',
      'Resonance Liberation - Final Act - Stagecraft Form', 'Basic Attack - Breakdown Form Stage 1', 'Basic Attack - Breakdown Form Stage 2', 'Jump',
      'Mid-air Attack - Breakdown Form Stage 1', 'Mid-air Attack - Breakdown Form Stage 2', 'Resonance Skill - Banish - Breakdown Form Stage 1']);
    expect(pressed(r, 'Qingxiao').map((m) => m.move.label).slice(0, 7)).toEqual(['Mid-air Attack - Stringblade Stage 1', 'Mid-air Attack - Stringblade Stage 2',
      'Mid-air Attack - Stringblade Stage 3', 'Basic Attack - Stringblade Stage 3', 'Basic Attack - Stringblade Stage 4', 'Resonance Skill - Severing Note: Judgement', 'Heavy Attack - Stringblade']);
  });

  it('…Tune Strain stacks: 2 after Denia’s Tune Break (+1 Gathered Mind), 3 (the limit: three responders) after the second; Mindlock 3 → 6 → 8; Interfered Marker from Inversion + Tune Break', () => {
    const r = simulate({ steps: STRAIN, freezeLiberation: true, fullConcerto: true }, strainTeam(), data);
    const q = pressed(r, 'Qingxiao');
    const lane = (m: (typeof q)[number], re: RegExp) => m.buffs.find((x) => re.test(x));
    expect(lane(q[0], /Tune Strain - Interfered stacks/)).toMatch(/×2$/);
    expect(lane(q[0], /Mindlock stacks/)).toMatch(/×3$/);
    expect(lane(q[7], /Mindlock stacks/)).toMatch(/×6$/); // after Heavy Attack - Stringblade
    expect(lane(q.at(-1)!, /Tune Strain - Interfered stacks/)).toMatch(/×3$/);
    expect(lane(q.at(-1)!, /Mindlock stacks/)).toMatch(/×8$/);
    // Interfered Marker: Mornye's Inversion put Observation Marker on the target, Denia's Tune Break turned it (8s)
    expect(q[0].buffs.join(' ')).toMatch(/Interfered Marker/);
  });
});
