import type { Character } from '../../../data/types';
import { atSequence, gainOf, gauge, spendOf, using, type SkillLine } from '../define';
import { BASE_BUTTONS, JUMP, genericMachine, jump, mk, ref, type Choice, type Machine, type MachineState } from '../../rotation/machine';
import { Action, SkillKind } from '../../enums';
import { Resource } from './resources';
import { When } from './enums';
import { Skill as Skills } from './skills';

const { TemplateCharge } = Resource;

/**
 * Template Charge from Resonance Skill: the text says it restores some, the data has no number. Estimate, named so it
 * shows up in the card's notModelled; replace from a recording. (Gains the data has come with the line: `gainOf` reads both.)
 */
export const TEMPLATE_CHARGE_PER_SKILL = 25;

/**
 * Template. Basic 1-4 builds Template Charge (game data, HitTerm.special[0]). Heavy at 100 Template Charge is
 * Heavy Attack - Template (spends it); otherwise the plain Heavy. Skill: +25 Template Charge (estimate), chains into
 * Stage 3. Intro chains into Stage 2. In the air: Mid-air Attack, then Basic is Stage 4.
 *
 * Layout every machine follows:
 *   R(s)        the kit's resources with their defaults (stored in state.res)
 *   at(...)     the next state: lands unless `air: true`; resets the combo unless `stage` / `next` is given
 *   hints       what each button does, shown on hover
 *   press       one branch per button, in this order: jump, basic (air), basic, heavy, skill, liberation, intro, the rest
 * A move: mk(c, SkillKind.X, [ref(Skill.X)], timing, events, extra). `extra`: warn (missing resource; still counted),
 * cast (its skill's Concerto Regen / Resonance Cost rows apply), concerto / energy (what the text gives on top of the
 * data), spendConcerto, choice (a per-step pick, read from `option`), levels (stacks this move sets for its own hits),
 * special (the button glows). Timing and events: Action.Basic, Action.Heavy… (Action.Air / Action.Dodge for timing).
 */
export function templateMachine(c: Character, sequence = 0): Machine {
  // the lines with every change from this sequence on folded in; `when` changes are asked for by name
  const Skill = atSequence(Skills, sequence);
  const g = genericMachine(c);
  // state flags that aren't resources: afterSkill = the next Stage 3 gets its When.AfterSkill change
  const R = (s: MachineState) => ({ afterSkill: 0, ...s.res } as Record<string, number>);
  const stages = [Skill.BasicAttackStage1, Skill.BasicAttackStage2, Skill.BasicAttackStage3, Skill.BasicAttackStage4];
  const hints: Record<string, string> = {
    basic: 'Basic 1-4 (Template Charge) · in the air: Mid-air Attack, then Stage 4',
    heavy: 'Heavy Attack - Template at 100 Template Charge',
    skill: 'Template Skill (+25 Template Charge, → Stage 3)',
  };
  return {
    buttons: [...BASE_BUTTONS.map((b) => ({ ...b, hint: hints[b.id] ?? b.hint })), JUMP],
    exact: g.exact,
    // S2: enters the fight with 50 Template Charge
    initial: () => ({ stage: 0, family: 'basic', form: 'normal', res: { [TemplateCharge.key]: sequence >= 2 ? 50 : 0 } }),
    swappedOut: (s) => ({ ...s, stage: 0, next: undefined, air: false }),
    gauges: (s) => [gauge(TemplateCharge, Math.round(using(R(s)).get(TemplateCharge)))],
    press: (s, b, option) => {
      const r = R(s);
      const { get, plus, set } = using(r);
      const at = (patch: Partial<MachineState>, res: Record<string, number> = {}): MachineState => ({ stage: 0, family: 'basic', form: 'normal', air: false, ...patch, res: { ...r, ...res } });
      const charge = (line: SkillLine, when?: string) => plus(TemplateCharge, gainOf(line, TemplateCharge, when));
      if (b === Action.Jump) return jump(s);
      if (b === Action.Basic && s.air) return { move: mk(c, SkillKind.Normal, [ref(Skill.MidAirAttack)], Action.Air, [Action.Basic]), state: at({ next: 3 }) };
      if (b === Action.Basic) {
        const n = s.next !== undefined ? s.next : s.family === 'basic' ? s.stage % 4 : 0;
        // after her Skill, the line's When.AfterSkill change counts too (and the flag is used up by Stage 3)
        const when = r.afterSkill ? When.AfterSkill : undefined;
        return { move: mk(c, SkillKind.Normal, [ref(stages[n])], Action.Basic, [Action.Basic], {}, when), state: at({ stage: n + 1 }, { ...charge(stages[n], when), ...(n === 2 ? { afterSkill: 0 } : {}) }) };
      }
      if (b === Action.Heavy) {
        if (get(TemplateCharge) >= spendOf(Skill.HeavyAttackTemplate, TemplateCharge)) return { move: mk(c, SkillKind.Forte, [ref(Skill.HeavyAttackTemplate)], Action.Heavy, [Action.Heavy], { special: true }), state: at({}, set(TemplateCharge, 0)) };
        return { move: mk(c, SkillKind.Normal, [ref(Skill.HeavyAttack)], Action.Heavy, [Action.Heavy]), state: at({}, charge(Skill.HeavyAttack)) };
      }
      if (b === Action.Skill) {
        // a per-step pick: the rotation step stores `option`
        const parried = (option ?? 0) === 1;
        const choice: Choice = { label: 'Template Skill', options: ['Not attacked', 'Parried'], value: parried ? 1 : 0 };
        return { move: mk(c, SkillKind.Skill, [ref(parried ? Skill.TemplateCounter : Skill.TemplateSkill)], Action.Skill, [Action.Skill], { cast: true, choice }), state: at({ next: 2 }, { ...charge(parried ? Skill.TemplateCounter : Skill.TemplateSkill), afterSkill: 1 }) };
      }
      if (b === Action.Liberation) return { move: mk(c, SkillKind.Liberation, [ref(Skill.TemplateLiberation)], Action.Liberation, [Action.Liberation], { cast: true }), state: at({}) };
      if (b === Action.Intro) return { move: mk(c, SkillKind.Intro, [ref(Skill.TemplateIntro)], Action.Intro, [Action.Intro], { cast: true }), state: at({ next: 1 }) };
      // Echo and Outro leave forms and resources as they are
      const out = g.press(s, b);
      return { move: out.move, state: b === Action.Echo || b === Action.Outro ? s : out.state };
    },
  };
}
