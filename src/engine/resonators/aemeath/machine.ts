import type { Character } from '../../../data/types';
import { mk, ref, genericMachine, BASE_BUTTONS, JUMP, jump, TUNE_BREAK, tuneBreakMove, type Choice, type Machine, type MachineState, type Move } from '../../rotation/machine';
import { Action, SkillKind } from '../../enums';
import { Resource } from './resources';
import { Skill as Skills } from './skills';
import { When } from './enums';
import { atSequence, gainOf, gauge, spendOf, type SkillLine, using } from '../define';

const { SynchronizationRate: Sync, ResonanceRate: Rate } = Resource;

/**
 * Aemeath (kit text). Two forms: Aemeath and her Mech (Mech lines are Resonance Skill DMG). Basic: 4 stages per form;
 * Stage 4 enters Seraphic Duo (5s; not timed: kept until a Duet / Finale). Heavy: Charged II (pick: Charged I);
 * Basic after it is Stage 3 (Charged I: Stage 2). Skill, in order: Finale (Unbound, full Synchronization Rate and
 * Resonance Rate) · Seraphic Duet (in Duo with 100 Synchronization Rate: Overture as Aemeath → Mech, Encore as the
 * Mech → Aemeath; Basic after it: Stage 2) · Sync Strike (right after Stage 2-4, a Heavy or a Dodge Counter:
 * Armament Merge → Mech, Call of Dawn → Aemeath; Basic after: Stage 2) · Form Switch (with the other form's Stage 1).
 * Liberation: Overdrive (→ Mech, Stardust Resonance for 2 Duets, Unbound: Liberation becomes Finale; Basic after: Mech
 * Stage 2) or Finale (→ Aemeath; depletes both rates, ends Unbound). Intro: Songs Across the Universe (Aemeath) or Debut
 * of Meteoric Radiance (Mech), Starlume Acceleration (Overdrive +1 Resonance Rate); Basic after: Stage 3.
 * Instant Response: in Unbound with full Resonance Rate; Charged II there gives 200 Synchronization Rate and its 200%
 * Amplify (Before All Sounds), and ends it. Tune Break: Basic after it is Stage 3.
 * Not timed (the player stays inside them): Seraphic Duo's 5s, Stardust's 30s, Unbound's 60s, Starlume's 15s.
 */
export function aemeathMachine(c: Character, sequence = 0): Machine {
  const Skill = atSequence(Skills, sequence);
  const g = genericMachine(c);
  const basic = {
    aem: [Skill.BasicAttackAemeathStage1, Skill.BasicAttackAemeathStage2, Skill.BasicAttackAemeathStage3, Skill.BasicAttackAemeathStage4],
    mech: [Skill.BasicAttackMechStage1, Skill.BasicAttackMechStage2, Skill.BasicAttackMechStage3, Skill.BasicAttackMechStage4],
  };
  const R = (s: MachineState) => ({ sync: 0, rate: 0, duo: 0, unbound: 0, stardust: 0, starlume: 0, instant: 0, instantUsed: 0, chain: 0, ...s.res });
  const hints: Record<string, string> = {
    basic: 'Stages 1-4 of the current form (Stage 4: Seraphic Duo); in the air: Mid-air Attack',
    heavy: 'Charged II (pick: Charged I); in Instant Response + Unbound: +200 Synchronization Rate',
    skill: 'Finale (Unbound, 200 Sync + 4 Resonance Rate) · Seraphic Duet (Duo, 100 Sync) · Sync Strike after Stage 2-4 / Heavy · else Form Switch',
    liberation: 'Overdrive (→ Mech, Stardust, Unbound) · in Unbound: Finale',
  };
  return {
    buttons: [...BASE_BUTTONS.map((b) => ({ ...b, hint: hints[b.id] ?? b.hint })), JUMP, TUNE_BREAK],
    exact: g.exact,
    initial: () => ({ stage: 0, family: 'aem', form: 'aem', res: {} }),
    // switching out ends combos, Seraphic Duo and a pending Sync Strike; the form and the rates stay
    swappedOut: (s) => ({ ...s, stage: 0, next: undefined, air: false, family: s.form ?? 'aem', res: { ...R(s), duo: 0, chain: 0 } }),
    gauges: (s) => {
      const { get } = using(R(s));
      return [gauge(Sync, get(Sync)), gauge(Rate, get(Rate))];
    },
    press: (s, b, option) => {
      const form = (s.form ?? 'aem') as 'aem' | 'mech';
      const other = form === 'aem' ? 'mech' : 'aem';
      const r = R(s);
      const { get, plus, set } = using(r);
      // Instant Response: whenever Unbound and Resonance Rate is full (until a Charged II / Finale ends it)
      const settle = (res: Record<string, number>) => ({ ...res, instant: res.unbound && res.rate >= Rate.max && res.instantUsed !== 1 ? 1 : res.instant });
      const at = (f: 'aem' | 'mech', patch: Partial<MachineState>, res: Record<string, number> = {}): MachineState =>
        ({ stage: 0, family: f, form: f, air: false, ...patch, res: settle({ ...r, chain: 0, ...res }) });
      const syncOf = (line: SkillLine, when?: string) => plus(Sync, gainOf(line, Sync, when));
      const instantLevels = { 'c.aem.instant': r.instant, 'c.aem.s1': r.instant };

      const finale = (): { move: Move; state: MachineState } => {
        const need = spendOf(Skill.HeavenfallEdictFinale, Sync);
        const warn = get(Sync) < need || get(Rate) < Rate.max ? `Finale needs ${need} Synchronization Rate and ${Rate.max} Resonance Rate (has ${Math.round(get(Sync))} / ${get(Rate)})` : undefined;
        return {
          move: mk(c, SkillKind.Liberation, [ref(Skill.HeavenfallEdictFinale)], Action.Liberation, [Action.Liberation], { cast: true, warn, special: true }),
          state: at('aem', {}, { ...set(Sync, 0), ...set(Rate, 0), unbound: 0, duo: 0, instant: 0, instantUsed: 0 }),
        };
      };

      if (b === JUMP.id) return jump(s);
      if (b === TUNE_BREAK.id) return { move: tuneBreakMove(), state: { ...s, stage: 0, next: 2, res: { ...r, chain: 0 } } };
      if (b === Action.Intro) {
        const line = form === 'aem' ? Skill.SongsAcrossTheUniverse : Skill.DebutOfMeteoricRadiance;
        return { move: mk(c, SkillKind.Intro, [ref(line)], Action.Intro, [Action.Intro], { cast: true }), state: at(form, { next: 2 }, { ...syncOf(line), starlume: 1 }) };
      }
      if (b === Action.Basic) {
        if (s.air) {
          const line = form === 'aem' ? Skill.MidAirAttackAemeath : Skill.MidAirAttackMech;
          return { move: mk(c, SkillKind.Normal, [ref(line)], Action.Air, [Action.Basic]), state: at(form, { next: 1 }, syncOf(line)) };
        }
        const n = s.next !== undefined ? s.next : s.family === form ? s.stage % 4 : 0;
        const line = basic[form][n];
        return {
          move: mk(c, line.kind, [ref(line)], Action.Basic, [Action.Basic]),
          state: at(form, { stage: n + 1 }, { ...syncOf(line), chain: n >= 1 ? 1 : 0, ...(n === 3 ? { duo: 1 } : {}) }),
        };
      }
      if (b === Action.Heavy) {
        const first = (option ?? 0) === 1;
        const choice: Choice = { label: 'Heavy Attack', options: ['Charged II', 'Charged I'], value: first ? 1 : 0 };
        const line = form === 'aem'
          ? (first ? Skill.HeavyAttackAemeathChargedI : Skill.HeavyAttackAemeathChargedII)
          : (first ? Skill.HeavyAttackMechChargedI : Skill.HeavyAttackMechChargedII);
        const when = !first && r.instant && r.unbound ? When.InstantUnbound : undefined;
        return {
          move: mk(c, line.kind, [ref(line)], Action.Heavy, [Action.Heavy], { choice, levels: instantLevels, ...(when ? { special: true } : {}) }, when),
          // Charged II ends Instant Response
          state: at(form, { next: first ? 1 : 2 }, { ...syncOf(line, when), chain: 1, ...(first ? {} : { instant: 0, instantUsed: r.instant ? 1 : r.instantUsed }) }),
        };
      }
      if (b === Action.Skill) {
        if (r.unbound && get(Sync) >= Sync.max && get(Rate) >= Rate.max) return finale();
        if (r.duo && get(Sync) >= spendOf(Skill.SeraphicDuetOverture, Sync)) {
          const line = form === 'aem' ? Skill.SeraphicDuetOverture : Skill.SeraphicDuetEncore;
          const stardust = r.stardust > 0;
          return {
            move: mk(c, SkillKind.Forte, [ref(line)], Action.Skill, [Action.Skill], { cast: true, special: true, tags: { duet: 1, ...(stardust ? { stardust: 1 } : {}) } }),
            state: at(other, { next: 1 }, { ...plus(Sync, -spendOf(line, Sync)), ...plus(Rate, gainOf(line, Rate)), duo: 0, stardust: Math.max(0, r.stardust - 1) }),
          };
        }
        if (r.chain) {
          const line = form === 'aem' ? Skill.SyncStrikeArmamentMerge : Skill.SyncStrikeCallOfDawn;
          return { move: mk(c, SkillKind.Skill, [ref(line)], Action.Skill, [Action.Skill], { cast: true }), state: at(other, { next: 1 }, syncOf(line)) };
        }
        // Form Switch: the other form's Stage 1 comes with it
        const line = basic[other][0];
        return {
          move: { ...mk(c, line.kind, [ref(line)], Action.Skill, [Action.Skill], { cast: true, named: 'Form Switch' }), label: `Resonance Skill - Form Switch + ${line.label.replace(/ DMG$/, '')}` },
          state: at(other, { stage: 1 }, syncOf(line)),
        };
      }
      if (b === Action.Liberation) {
        if (r.unbound) return finale();
        const line = Skill.HeavenfallEdictOverdrive;
        return {
          move: mk(c, SkillKind.Liberation, [ref(line)], Action.Liberation, [Action.Liberation], { cast: true, tags: { overdrive: 1 } }),
          state: at('mech', { next: 1 }, { ...syncOf(line), ...plus(Rate, gainOf(line, Rate) + (r.starlume ? 1 : 0)), starlume: 0, stardust: 2, unbound: 1 }),
        };
      }
      const out = g.press(s, b);
      return { move: out.move, state: b === Action.Echo || b === Action.Outro ? s : at(form, {}) };
    },
  };
}
