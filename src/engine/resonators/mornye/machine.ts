import { When } from './enums';
import type { Character } from '../../../data/types';
import { mk, ref, genericMachine, BASE_BUTTONS, type Machine, type MachineState, type Choice } from '../../rotation/machine';
import { Action, SkillKind } from '../../enums';
import { Resource } from './resources';
import { Skill as Skills } from './skills';
import { atSequence, gainOf, gauge, spendOf, type SkillLine, using } from '../define';

const { RestMassEnergy, RelativeMomentum } = Resource;

/**
 * Mornye. What each line gives and costs is on the line (skills.ts). Baseline Mode: Basic 1-4 and Heavy build Rest Mass Energy; Skill is Expectation Error (parry; when attacked:
 * Optimal Solution); Heavy at full Rest Mass Energy: Geopotential Shift → Wide Field Observation Mode (in the air,
 * generating a Syntony Field). Intro Convergence enters it too. In it: Basic 1-3 (Stage 3: Blueprint's Concerto once
 * per mode) and Skill Distributed Array build Relative Momentum; when full, Basic or Heavy is
 * Inversion. Switching out ends the mode.
 */
export function mornyeMachine(c: Character, sequence = 0): Machine {
  const Skill = atSequence(Skills, sequence);
  const g = genericMachine(c);
  const R = (s: MachineState) => ({ rest: 0, momentum: 0, wfConcerto: 0, ...s.res });
  const base = [Skill.BasicAttackStage1, Skill.BasicAttackStage2, Skill.BasicAttackStage3, Skill.BasicAttackStage4];
  const wf = [Skill.BasicAttackWideFieldObservationModeStage1, Skill.BasicAttackWideFieldObservationModeStage2, Skill.BasicAttackWideFieldObservationModeStage3];
  const field = ref(Skill.SyntonyField);
  const hints: Record<string, string> = {
    basic: 'Baseline: Basic 1-4 (Rest Mass Energy) · Wide Field Observation Mode: Basic 1-3 (Relative Momentum), Inversion at 100',
    heavy: 'Geopotential Shift at 100 Rest Mass Energy (→ Wide Field Observation Mode) · Inversion at 100 Relative Momentum',
    skill: 'Expectation Error (pick: parried → Optimal Solution) · Wide Field Observation Mode: Distributed Array',
  };
  return {
    buttons: BASE_BUTTONS.map((b) => ({ ...b, hint: hints[b.id] ?? b.hint })),
    exact: g.exact,
    initial: () => ({ stage: 0, family: 'base', form: 'base', res: {} }),
    swappedOut: (s) => ({ ...s, stage: 0, next: undefined, air: false, form: 'base', family: 'base' }),
    gauges: (s) => {
      const r = R(s);
      const { get } = using(r);
      return s.form === 'wf' ? [gauge(RelativeMomentum, get(RelativeMomentum))] : [gauge(RestMassEnergy, get(RestMassEnergy))];
    },
    press: (s, b, option) => {
      const form = s.form ?? 'base';
      const r = R(s);
      const { get, plus, set } = using(r);
      const at = (f: string, patch: Partial<MachineState>, res: Record<string, number> = {}): MachineState => ({ stage: 0, family: f, form: f, air: f === 'wf', ...patch, res: { ...r, ...res } });
      const rest = (line: SkillLine) => plus(RestMassEnergy, gainOf(line, RestMassEnergy));
      const enterWf = { ...set(RestMassEnergy, 0), wfConcerto: 0 };
      if (b === Action.Intro) return { move: { ...mk(c, SkillKind.Intro, [ref(Skill.Convergence), field], Action.Intro, [Action.Intro], { cast: true }), label: 'Intro Skill - Convergence + Syntony Field' }, state: at('wf', {}, enterWf) };
      if (form === 'wf') {
        const inversion = () => ({ move: mk(c, SkillKind.Forte, [ref(Skill.HeavyAttackInversion)], Action.Heavy, [Action.Heavy], { special: true, tags: { observation: 1 } }), state: at('wf', {}, set(RelativeMomentum, 0)) });
        if ((b === Action.Basic || b === Action.Heavy) && get(RelativeMomentum) >= spendOf(Skill.HeavyAttackInversion, RelativeMomentum)) return inversion();
        if (b === Action.Basic) {
          const n = s.family === 'wf' ? s.stage % 3 : 0;
          const bonus = n === 2 && !r.wfConcerto;
          return { move: mk(c, SkillKind.Normal, [ref(wf[n])], Action.Basic, [Action.Basic], {}, bonus ? When.FirstStage3InMode : undefined), state: at('wf', { stage: n + 1 }, { ...plus(RelativeMomentum, gainOf(wf[n], RelativeMomentum)), ...(bonus ? { wfConcerto: 1 } : {}) }) };
        }
        if (b === Action.Heavy) return { move: mk(c, SkillKind.Normal, [], Action.Heavy, [], { label: 'Heavy Attack', warn: `Inversion needs ${spendOf(Skill.HeavyAttackInversion, RelativeMomentum)} Relative Momentum (has ${get(RelativeMomentum)})` }), state: s };
        if (b === Action.Skill) {
          return { move: mk(c, SkillKind.Skill, [ref(Skill.DistributedArray)], Action.Skill, [Action.Skill], { cast: true }), state: at('wf', {}, plus(RelativeMomentum, gainOf(Skill.DistributedArray, RelativeMomentum))) };
        }
        if (b === Action.Liberation) return { move: mk(c, SkillKind.Liberation, [ref(Skill.CriticalProtocol)], Action.Liberation, [Action.Liberation], { cast: true }), state: at('wf', {}) };
        const out = g.press(s, b);
        return { move: out.move, state: b === Action.Echo || b === Action.Outro ? s : at('wf', {}) };
      }
      if (b === Action.Basic) {
        const n = s.next !== undefined ? s.next : s.family === 'base' ? s.stage % 4 : 0;
        return { move: mk(c, SkillKind.Normal, [ref(base[n])], Action.Basic, [Action.Basic]), state: at('base', { stage: n + 1 }, rest(base[n])) };
      }
      if (b === Action.Heavy) {
        if (get(RestMassEnergy) >= spendOf(Skill.HeavyAttackGeopotentialShift, RestMassEnergy)) return { move: { ...mk(c, SkillKind.Forte, [ref(Skill.HeavyAttackGeopotentialShift), field], Action.Heavy, [Action.Heavy], { special: true }), label: 'Heavy Attack - Geopotential Shift + Syntony Field' }, state: at('wf', {}, enterWf) };
        return { move: mk(c, SkillKind.Normal, [ref(Skill.HeavyAttack)], Action.Heavy, [Action.Heavy]), state: at('base', {}, rest(Skill.HeavyAttack)) };
      }
      if (b === Action.Skill) {
        const parried = (option ?? 0) === 1;
        const choice: Choice = { label: 'Expectation Error', options: ['Not attacked (Basic → Stage 2)', 'Parried → Optimal Solution'], value: parried ? 1 : 0 };
        if (parried) return { move: mk(c, SkillKind.Skill, [ref(Skill.OptimalSolution)], Action.Skill, [Action.Skill], { cast: true, choice }), state: at('base', {}, rest(Skill.OptimalSolution)) };
        return { move: { ...mk(c, SkillKind.Skill, [], Action.Skill, [Action.Skill], { cast: true, choice, named: 'Expectation Error' }), label: 'Resonance Skill - Expectation Error' }, state: at('base', { next: 1 }) };
      }
      if (b === Action.Liberation) return { move: mk(c, SkillKind.Liberation, [ref(Skill.CriticalProtocol)], Action.Liberation, [Action.Liberation], { cast: true }), state: at('base', {}) };
      const out = g.press(s, b);
      return { move: out.move, state: b === Action.Echo || b === Action.Outro ? s : at('base', {}) };
    },
  };
}
