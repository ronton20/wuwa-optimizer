import type { Character } from '../../../data/types';
import { atSequence, gainOf, gauge, spendOf, type SkillLine, using } from '../define';
import { mk, ref, genericMachine, BASE_BUTTONS, type Machine, type MachineState, type RowRef, type Button } from '../../rotation/machine';
import { Action, SkillKind } from '../../enums';
import { KitButton, When } from './enums';
import { Resource } from './resources';
import { Skill as Skills } from './skills';


const { ElectricSurge } = Resource;

const HOLD_SKILL: Button = { id: KitButton.HoldSkill, label: 'Hold Resonance Skill', kind: SkillKind.Skill, hint: 'Held Overshock at 120 Electric Surge (60 Concerto → Apex Resonance) · Apex Resonance: Thrum of All Sounds: Aero, in the air its Plunging Attack' };

/**
 * Rover: Electro. Basic 1-4, Skill Thunderclap (press again: Basic Attack - Repel), Intro: they build Electric Surge
 * (game data, on the lines). When full: Skill is Overshock (team ATK +10%, → Stage 4); held, it spends Concerto
 * and enters Apex Resonance. In it, Skill is Thrum of All Sounds: Spectro 1-3, Havoc 1-3, Silencing Blade; held on the
 * ground Thrum: Aero (into the air), then Skill: Havoc Mid-air 1-3, Aero Mid-air 1-2, Aero Plunging (held: plunge now),
 * then Silencing Blade. Every Thrum hit triggers Thunder Bane (estimate: once per stage). The Outro ends Apex Resonance.
 * Thunder Rage (10% a second) isn't timed.
 */
export function roverElectroMachine(c: Character, sequence = 0): Machine {
  const Skill = atSequence(Skills, sequence);
  const g = genericMachine(c);
  const R = (s: MachineState) => ({ surge: 0, apex: 0, repel: 0, thrum: 0, airThrum: 0, ...s.res });
  const stages = [Skill.BasicAttackStage1, Skill.BasicAttackStage2, Skill.BasicAttackStage3, Skill.BasicAttackStage4];
  const ground = [Skill.ThrumOfAllSoundsSpectroStage1, Skill.ThrumOfAllSoundsSpectroStage2, Skill.ThrumOfAllSoundsSpectroStage3, Skill.ThrumOfAllSoundsHavocStage1,
    Skill.ThrumOfAllSoundsHavocStage2, Skill.ThrumOfAllSoundsHavocStage3, Skill.ThrumOfAllSoundsSilencingBlade];
  const air = [Skill.ThrumOfAllSoundsHavocMidAirAttackStage1, Skill.ThrumOfAllSoundsHavocMidAirAttackStage2, Skill.ThrumOfAllSoundsHavocMidAirAttackStage3,
    Skill.ThrumOfAllSoundsAeroMidAirAttackStage1, Skill.ThrumOfAllSoundsAeroMidAirAttackStage2, Skill.ThrumOfAllSoundsAeroPlungingAttack];
  const hints: Record<string, string> = {
    basic: 'Basic 1-4 (Electric Surge) · after Thunderclap: Repel',
    skill: 'Thunderclap · Overshock at 120 Electric Surge (tapped: team ATK +10%) · Apex Resonance: Thrum of All Sounds',
  };
  return {
    buttons: [...BASE_BUTTONS.map((b) => ({ ...b, hint: hints[b.id] ?? b.hint })), HOLD_SKILL],
    exact: g.exact,
    initial: () => ({ stage: 0, family: 'basic', form: 'normal', res: {} }),
    swappedOut: (s) => ({ ...s, stage: 0, next: undefined, air: false, res: { ...R(s), repel: 0 } }),
    gauges: (s) => [gauge(ElectricSurge, Math.round(using(R(s)).get(ElectricSurge)))],
    press: (s, b) => {
      const r = R(s);
      const { get, plus, set } = using(r);
      const at = (patch: Partial<MachineState>, res: Record<string, number> = {}): MachineState => ({ stage: 0, family: 'basic', form: r.apex || res.apex ? 'apex' : 'normal', air: false, ...patch, res: { ...r, repel: 0, ...res } });
      const surge = (rows: RowRef[]) => plus(ElectricSurge, rows.reduce((a, x) => a + (x.line ? gainOf(x.line, ElectricSurge) : 0), 0));
      const levels = { 'c.rove.regression': r.apex };
      const thrum = (row: SkillLine, patch: Partial<MachineState>, res: Partial<typeof r>) => ({
        move: { ...mk(c, SkillKind.Forte, [ref(row), ref(Skill.ThunderBane)], Action.Skill, [Action.Skill], { levels }), label: `Resonance Skill - ${row.label.replace(/ DMG$/, '')} + Thunder Bane` },
        state: at(patch, res),
      });
      if (b === Action.Basic && r.repel) {
        const rows = [ref(Skill.BasicAttackRepel)];
        return { move: mk(c, SkillKind.Skill, rows, Action.Basic, [Action.Basic], { levels }), state: at({}, surge(rows)) };
      }
      if (b === Action.Basic) {
        const n = s.next !== undefined ? s.next : s.family === 'basic' ? s.stage % 4 : 0;
        const rows = [ref(stages[n])];
        return { move: mk(c, SkillKind.Normal, rows, Action.Basic, [Action.Basic], { levels }), state: at({ stage: n + 1 }, surge(rows)) };
      }
      if (b === KitButton.HoldSkill) {
        if (r.apex && s.air) return thrum(air[5], { air: false }, { airThrum: 0, thrum: 6 });
        if (r.apex) return thrum(Skill.ThrumOfAllSoundsAero, { air: true }, { airThrum: 0 });
        const need = spendOf(Skill.Overshock, ElectricSurge);
        const warn = get(ElectricSurge) < need ? `Overshock needs ${need} Electric Surge (has ${Math.round(get(ElectricSurge))})` : undefined;
        return {
          move: { ...mk(c, SkillKind.Forte, [ref(Skill.Overshock)], Action.Skill, [Action.Skill], { warn, special: true, levels: { 'c.rove.regression': 1 } }, When.Held), label: 'Resonance Skill - Overshock (held → Apex Resonance)' },
          state: at({ next: 3 }, { ...set(ElectricSurge, 0), apex: 1, thrum: 0 }),
        };
      }
      if (b === Action.Skill) {
        if (r.apex && s.air) {
          const n = Math.min(r.airThrum, 5);
          return thrum(air[n], n === 5 ? { air: false } : { air: true }, n === 5 ? { airThrum: 0, thrum: 6 } : { airThrum: n + 1 });
        }
        if (r.apex) return thrum(ground[r.thrum % 7], {}, { thrum: (r.thrum % 7) + 1 });
        if (get(ElectricSurge) >= spendOf(Skill.Overshock, ElectricSurge)) return { move: { ...mk(c, SkillKind.Forte, [ref(Skill.Overshock)], Action.Skill, [Action.Skill], { special: true, levels }), label: 'Resonance Skill - Overshock (tapped: team ATK +10%)' }, state: at({ next: 3 }, set(ElectricSurge, 0)) };
        const rows = [ref(Skill.Thunderclap)];
        return { move: mk(c, SkillKind.Skill, rows, Action.Skill, [Action.Skill], { cast: true, levels }), state: { ...at({}, surge(rows)), res: { ...r, ...surge(rows), repel: 1 } } };
      }
      if (b === Action.Liberation) return { move: mk(c, SkillKind.Liberation, [ref(Skill.UltimateTactics)], Action.Liberation, [Action.Liberation], { cast: true, levels }), state: at({ air: !!s.air }) };
      if (b === Action.Intro) {
        const rows = [ref(Skill.ThunderousFury)];
        return { move: mk(c, SkillKind.Intro, rows, Action.Intro, [Action.Intro], { cast: true, levels }), state: at({}, surge(rows)) };
      }
      // the Outro ends Apex Resonance
      if (b === Action.Outro) return { move: g.press(s, Action.Outro).move, state: { ...s, form: 'normal', res: { ...r, apex: 0, thrum: 0, airThrum: 0 } } };
      const out = g.press(s, b);
      return { move: out.move, state: b === Action.Echo ? s : at({}) };
    },
  };
}
