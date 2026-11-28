import type { Character } from '../../../data/types';
import { mk, ref, genericMachine, BASE_BUTTONS, type Machine, type MachineState, type RowRef, type Choice } from '../../rotation/machine';
import { Action, SkillKind } from '../../enums';
import { Resource, TRACE_PER_PHOTO } from './resources';
import { Skill } from './skills';
import { gainOf, spendOf, using } from '../define';

const { Trace } = Resource;

/**
 * Lucilla. Trace makes Photos (TRACE_PER_PHOTO each, max 3); her Intro, Spotlight / Compensate and Basic 3 give it (on
 * the lines, skills.ts). Liberation (3 Photos) enters Reminiscence: holding Basic there is Tracing Forms 1-2-3, one
 * Oblivion per Photo, then Letting It Go, which ends Reminiscence.
 */
export function lucillaMachine(c: Character): Machine {
  const g = genericMachine(c);
  const R = (s: MachineState) => ({ trace: 0, ...s.res });
  const photos = (trace: number) => Math.floor(Math.min(Trace.max, trace) / TRACE_PER_PHOTO);
  return {
    buttons: BASE_BUTTONS.map((b) => ({ ...b, hint: ({ basic: 'In Reminiscence: held, Tracing Forms 1-2-3, Oblivion per Photo, Letting It Go', skill: 'Spotlight (perfect hold) or Compensate', liberation: 'Clear As Day: needs 3 Photos' } as Record<string, string>)[b.id] ?? b.hint })),
    exact: g.exact,
    initial: () => ({ stage: 0, family: 'basic', form: 'normal', res: { trace: 0 } }),
    swappedOut: (s) => ({ ...s, stage: 0, next: undefined }),
    gauges: (s) => [{ label: 'Photos', value: photos(using(R(s)).get(Trace)), max: Trace.max / TRACE_PER_PHOTO }],
    press: (s, b, option) => {
      const form = s.form ?? 'normal';
      const r = R(s);
      const { get, plus, set } = using(r);
      const at = (f: string, patch: Partial<MachineState>, res: Record<string, number> = {}): MachineState => ({ stage: 0, family: f, form: f, ...patch, res: { ...r, ...res } });
      if (b === Action.Basic) {
        if (form === 'remi') {
          const p = photos(get(Trace));
          const rows: RowRef[] = [Skill.BasicAttackTracingFormsStage1, Skill.BasicAttackTracingFormsStage2, Skill.BasicAttackTracingFormsStage3].map((x) => ref(x));
          if (p) rows.push({ ...ref(Skill.Oblivion), times: p });
          rows.push(ref(Skill.LettingItGo));
          return { move: { ...mk(c, SkillKind.Liberation, rows, Action.Basic, [Action.Basic], { levels: { 'c.luc.s6': p, 'c.luc.s4': p }, tags: { chafeMode: p } }), label: `Basic Attack - Tracing Forms 1-2-3 + Oblivion ×${p} + Letting It Go`, timing: Action.Basic }, state: at('normal', {}, set(Trace, 0)) };
        }
        const n = s.next !== undefined ? s.next : s.family === 'basic' ? s.stage % 3 : 0;
        if (n < 2) return { move: mk(c, SkillKind.Normal, [ref([Skill.BasicAttackStage1, Skill.BasicAttackStage2][n])], Action.Basic, [Action.Basic]), state: { ...at('normal', { stage: n + 1 }), family: 'basic' } };
        const perfect = (option ?? 0) === 0;
        const choice: Choice = { label: 'Basic Attack Stage 3', options: ['Commendable', 'Unremarkable'], value: perfect ? 0 : 1 };
        const third = perfect ? Skill.BasicAttackStage3Commendable : Skill.BasicAttackStage3Unremarkable;
        return { move: mk(c, SkillKind.Normal, [ref(third)], Action.Basic, [Action.Basic], { choice }), state: at('normal', {}, plus(Trace, gainOf(third, Trace))) };
      }
      if (b === Action.Skill) {
        if (form === 'remi') return { move: { ...mk(c, SkillKind.Skill, [], Action.Skill, [], { warn: "Lucilla can't cast her Skill in Reminiscence" }) }, state: s };
        const spot = (option ?? 0) === 0;
        const choice: Choice = { label: 'Resonance Skill', options: ['Spotlight', 'Compensate'], value: spot ? 0 : 1 };
        // both chain into Basic Stage 2
        const line = spot ? Skill.Spotlight : Skill.Compensate;
        return { move: mk(c, SkillKind.Skill, [ref(line)], Action.Skill, [Action.Skill], { choice, ...(spot ? { tags: { chafeMode: 1 } } : {}) }), state: { ...at('normal', { next: 1 }, plus(Trace, gainOf(line, Trace))), family: 'basic' } };
      }
      if (b === Action.Liberation) {
        if (form === 'remi') return { move: mk(c, SkillKind.Liberation, [], Action.Liberation, [], { warn: "Lucilla can't cast her Liberation in Reminiscence" }), state: s };
        const need = photos(spendOf(Skill.ClearAsDay, Trace));
        const warn = photos(get(Trace)) < need ? `Clear As Day needs ${need} Photos (has ${photos(get(Trace))})` : undefined;
        return { move: mk(c, SkillKind.Liberation, [ref(Skill.ClearAsDay)], Action.Liberation, [Action.Liberation], { cast: true, warn, tags: { filmRoll: 4 }, special: true }), state: at('remi', {}) };
      }
      if (b === Action.Intro) {
        if (form === 'remi') return { move: mk(c, SkillKind.Intro, [ref(Skill.ClipItHardCut)], Action.Intro, [Action.Intro], { cast: true }), state: at('remi', {}) };
        return { move: mk(c, SkillKind.Intro, [ref(Skill.ClipIt)], Action.Intro, [Action.Intro], { cast: true }), state: at('normal', {}, plus(Trace, gainOf(Skill.ClipIt, Trace))) };
      }
      const out = g.press(s, b);
      return { move: out.move, state: b === Action.Echo || b === Action.Outro ? s : at(form, {}) };
    },
  };
}
