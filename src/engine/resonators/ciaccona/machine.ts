import type { Character } from '../../../data/types';
import { mk, ref, genericMachine, BASE_BUTTONS, JUMP, jump, type Machine, type MachineState } from '../../rotation/machine';
import { Action, SkillKind } from '../../enums';
import { Resource } from './resources';
import { Skill as Skills } from './skills';
import { atSequence, gainOf, gauge, spendOf, using } from '../define';

const { MusicalEssence } = Resource;

/**
 * Ciaccona. What each line gives and costs is on the line (skills.ts). Basic 1-4 (Stage 4 gives Musical Essence, 1 more
 * at S3; at S6 her Solo Concert's 220% hit). Intro gives Musical Essence and chains into Stage 3; Skill chains into Stage 2. In the air: Mid-air Attack 1, 2, then Basic is
 * Stage 4. Heavy at full Musical Essence is Quadruple Downbeat (spends them all); otherwise it jumps into a mid-air Heavy.
 * Liberation starts Recital: switching her out while in it fires a Symphonic Poem: Tonic (Green by default).
 */
export function ciacconaMachine(c: Character, sequence = 0): Machine {
  const Skill = atSequence(Skills, sequence);
  const g = genericMachine(c);
  const R = (s: MachineState) => ({ essence: 0, recital: 0, ...s.res });
  const stages = [Skill.Stage1, Skill.Stage2, Skill.Stage3, Skill.Stage4];
  const midAir = [Skill.MidAirAttackStage1, Skill.MidAirAttackStage2];
  const hints: Record<string, string> = {
    basic: 'Stage 1-4 (Stage 4: +1 Musical Essence) · in the air: Mid-air 1, 2, then Stage 4',
    heavy: 'Quadruple Downbeat at 3 Musical Essence · otherwise a jumping Heavy Attack',
    liberation: "Singer's Triple Cadenza: Recital (switching out fires a Tonic)",
  };
  return {
    buttons: [...BASE_BUTTONS.map((b) => ({ ...b, hint: hints[b.id] ?? b.hint })), JUMP],
    exact: g.exact,
    initial: () => ({ stage: 0, family: 'basic', form: 'normal', res: {} }),
    swappedOut: (s) => ({ ...s, stage: 0, next: undefined, air: false }),
    gauges: (s) => [gauge(MusicalEssence, using(R(s)).get(MusicalEssence))],
    press: (s, b) => {
      const r = R(s);
      const { get, plus, set } = using(r);
      const at = (patch: Partial<MachineState>, res: Record<string, number> = {}): MachineState => ({ stage: 0, family: 'basic', form: 'normal', air: false, ...patch, res: { ...r, ...res } });
      if (b === Action.Jump) return jump(s);
      if (b === Action.Basic && s.air) {
        const n = s.family === 'air' ? s.stage : 0;
        // after Mid-air 2, Basic is Stage 4
        if (n < 2) return { move: mk(c, SkillKind.Normal, [ref(midAir[n])], Action.Air, [Action.Basic]), state: n === 1 ? at({ next: 3 }) : at({ stage: 1, family: 'air', air: true }) };
      }
      if (b === Action.Basic) {
        const n = s.next !== undefined ? s.next : s.family === 'basic' ? s.stage % 4 : 0;
        const rows = [ref(stages[n]), ...(n === 3 && sequence >= 6 ? [ref(Skill.S6UnendingCadence)] : [])];
        return { move: mk(c, SkillKind.Normal, rows, Action.Basic, [Action.Basic]), state: at({ stage: n + 1 }, plus(MusicalEssence, gainOf(stages[n], MusicalEssence))) };
      }
      if (b === Action.Heavy) {
        if (get(MusicalEssence) >= spendOf(Skill.QuadrupleDownbeat, MusicalEssence)) return { move: mk(c, SkillKind.Forte, [ref(Skill.QuadrupleDownbeat)], Action.Heavy, [Action.Heavy], { cast: true, special: true }), state: at({}, set(MusicalEssence, 0)) };
        return { move: mk(c, SkillKind.Normal, [ref(Skill.HeavyAttack)], Action.Heavy, [Action.Heavy]), state: at({ family: 'air', air: true }) };
      }
      if (b === Action.Skill) return { move: mk(c, SkillKind.Skill, [ref(Skill.HarmonicAllegro)], Action.Skill, [Action.Skill], { cast: true }), state: at({ next: 1 }) };
      if (b === Action.Liberation) return { move: mk(c, SkillKind.Liberation, [ref(Skill.ImprovisedSymphonicPoemSkill)], Action.Liberation, [Action.Liberation], { cast: true }), state: at({}, { recital: 1 }) };
      // coming back on the field ends Recital
      if (b === Action.Intro) return { move: mk(c, SkillKind.Intro, [ref(Skill.RoamingWithTheWind)], Action.Intro, [Action.Intro], { cast: true }), state: at({ next: 2 }, { ...plus(MusicalEssence, gainOf(Skill.RoamingWithTheWind, MusicalEssence)), recital: 0 }) };
      if (b === Action.Outro && r.recital) {
        const o = g.press(s, Action.Outro).move;
        return { move: { ...o, rows: [...o.rows, ref(Skill.SymphonicPoemTonic)], label: `${o.label} + Symphonic Poem: Tonic` }, state: s };
      }
      const out = g.press(s, b);
      return { move: out.move, state: b === Action.Echo || b === Action.Outro ? s : out.state };
    },
  };
}
