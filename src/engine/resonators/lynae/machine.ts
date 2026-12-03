import type { Character } from '../../../data/types';
import { mk, ref, genericMachine, BASE_BUTTONS, JUMP, jump, type Choice, type Machine, type MachineState } from '../../rotation/machine';
import { Action, SkillKind } from '../../enums';
import { Resource } from './resources';
import { Skill as Skills } from './skills';
import { atSequence, gainOf, gauge, spendOf, type SkillLine, using } from '../define';

const { Overflow, Lumiflow, TrueColor } = Resource;
/** The event Lynae's Visual Impact buff (team Tune Break Boost +40, 30s) is timed from. */
export const VISUAL_IMPACT = 'kit:Visual Impact' as const;

/**
 * Lynae (kit text). Optical Sampling Stage: Basic 1-3, Skill Lynae-Style Palettes (Basic after: Stage 2) and the Intro
 * build Overflow; Heavy with full Overflow is Spark Collision (shortcut: always Lv. 3, a full charge: 120 Overflow →
 * 120 Lumiflow; Lv. 1/2 need a shorter hold) and enters Kaleidoscopic Parade. In it: Basic 1-5, Heavy = Ground Heavy
 * Attack + Graffiti Blast (in the air: Mid-air Heavy), Skill = Additive Color (pick: hold, Lynae-Style Palettes, which
 * exits it), Jump = Polychrome Leap (40 Lumiflow, +1 True Color, up to 3 in the air). In the air with 3 True Color,
 * Basic or Skill is Visual Impact (pick: Iridescent Splash, when Visual Impact is on its 25s cooldown). Liberation
 * Prismatic Overblast: Basic after it is To a Vivid Tomorrow!. The Outro ends Kaleidoscopic Parade.
 * Not timed: Lumiflow draining while standing still; the Visual Impact cooldown (the pick).
 */
export function lynaeMachine(c: Character, sequence = 0): Machine {
  const Skill = atSequence(Skills, sequence);
  const g = genericMachine(c);
  const R = (s: MachineState) => ({ overflow: 0, lumiflow: 0, trueColor: 0, leaps: 0, vivid: 0, ...s.res });
  const base = [Skill.BasicAttackStage1, Skill.BasicAttackStage2, Skill.BasicAttackStage3];
  const parade = [Skill.KaleidoscopicParadeBasicAttackStage1, Skill.KaleidoscopicParadeBasicAttackStage2, Skill.KaleidoscopicParadeBasicAttackStage3,
    Skill.KaleidoscopicParadeBasicAttackStage4, Skill.KaleidoscopicParadeBasicAttackStage5];
  const leaps = [Skill.BasicAttackPolychromeLeap1, Skill.BasicAttackPolychromeLeap2, Skill.BasicAttackPolychromeLeap3];
  const hints: Record<string, string> = {
    basic: 'Basic 1-3 (Overflow) · Kaleidoscopic Parade: Basic 1-5; in the air with 3 True Color: Visual Impact',
    heavy: 'Full Overflow: Spark Collision (→ Kaleidoscopic Parade) · Parade: Ground Heavy + Graffiti Blast / Mid-air Heavy',
    skill: 'Lynae-Style Palettes · Parade: Additive Color (pick: Palettes, exits it); in the air with 3 True Color: Visual Impact',
    jump: 'Jump · Kaleidoscopic Parade with 40 Lumiflow: Polychrome Leap (+1 True Color, up to 3 in the air)',
  };
  return {
    buttons: [...BASE_BUTTONS, JUMP].map((b) => ({ ...b, hint: hints[b.id] ?? b.hint })),
    exact: g.exact,
    initial: () => ({ stage: 0, family: 'base', form: 'base', res: {} }),
    // switching out resets the Leap combo; Parade and its resources stay (only the Outro ends it)
    swappedOut: (s) => ({ ...s, stage: 0, next: undefined, air: false, family: s.form ?? 'base', res: { ...R(s), leaps: 0, vivid: 0 } }),
    gauges: (s) => {
      const { get } = using(R(s));
      return s.form === 'parade' ? [gauge(Lumiflow, get(Lumiflow)), gauge(TrueColor, get(TrueColor))] : [gauge(Overflow, get(Overflow))];
    },
    press: (s, b, option) => {
      const form = s.form ?? 'base';
      const r = R(s);
      const { get, plus, set } = using(r);
      const at = (f: string, patch: Partial<MachineState>, res: Record<string, number> = {}): MachineState =>
        ({ stage: 0, family: f, form: f, air: false, ...patch, res: { ...r, vivid: 0, ...res } });
      const add = (line: SkillLine, ...rs: (typeof Overflow)[]) => Object.assign({}, ...rs.map((x) => plus(x, gainOf(line, x))));

      if (b === Action.Intro) {
        const line = Skill.TimeToShowSomeColors;
        return { move: mk(c, SkillKind.Intro, [ref(line)], Action.Intro, [Action.Intro], { cast: true }), state: at(form, { air: s.air }, form === 'parade' ? add(line, Lumiflow) : add(line, Overflow)) };
      }
      if (b === Action.Liberation) return { move: mk(c, SkillKind.Liberation, [ref(Skill.PrismaticOverblast)], Action.Liberation, [Action.Liberation], { cast: true }), state: at(form, {}, { vivid: 1 }) };
      if (b === Action.Outro) { const out = g.press(s, b); return { move: out.move, state: at('base', {}, { ...set(Lumiflow, 0), ...set(TrueColor, 0), leaps: 0 }) }; }

      // in the air with 3 True Color: Visual Impact (pick: Iridescent Splash)
      if ((b === Action.Basic || b === Action.Skill) && form === 'parade' && s.air && get(TrueColor) >= spendOf(Skill.BasicAttackVisualImpact, TrueColor)) {
        const splash = (option ?? 0) === 1;
        const choice: Choice = { label: 'With 3 True Color', options: ['Visual Impact', 'Iridescent Splash (Visual Impact on cooldown)'], value: splash ? 1 : 0 };
        const line = splash ? Skill.BasicAttackIridescentSplash : Skill.BasicAttackVisualImpact;
        return {
          move: mk(c, SkillKind.Forte, [ref(line)], Action.Basic, splash ? [Action.Basic] : [Action.Basic, VISUAL_IMPACT], { choice, special: true }),
          state: at('parade', { next: 1 }, { ...set(TrueColor, 0), leaps: 0 }),
        };
      }
      if (b === JUMP.id) {
        if (form === 'parade' && get(Lumiflow) >= spendOf(leaps[0], Lumiflow) && r.leaps < 3) {
          const line = leaps[r.leaps];
          return {
            move: mk(c, SkillKind.Forte, [ref(line)], Action.Basic, [Action.Basic], { special: true }),
            state: at('parade', { air: true, next: r.leaps === 0 ? 1 : undefined }, { ...plus(Lumiflow, -spendOf(line, Lumiflow)), ...add(line, TrueColor), leaps: r.leaps + 1 }),
          };
        }
        return jump(s);
      }
      if (form === 'parade') {
        if (b === Action.Basic) {
          if (r.vivid) return { move: mk(c, SkillKind.Liberation, [ref(Skill.BasicAttackToAVividTomorrow)], Action.Basic, [Action.Basic]), state: at('parade', { next: 1 }, add(Skill.BasicAttackToAVividTomorrow, Lumiflow)) };
          if (s.air) return { move: mk(c, SkillKind.Normal, [ref(Skill.KaleidoscopicParadeMidAirAttack)], Action.Air, [Action.Basic]), state: at('parade', {}, { leaps: 0 }) };
          const n = s.next !== undefined ? s.next : s.family === 'parade' ? s.stage % 5 : 0;
          return { move: mk(c, SkillKind.Normal, [ref(parade[n])], Action.Basic, [Action.Basic]), state: at('parade', { stage: n + 1 }, { ...add(parade[n], Lumiflow), leaps: 0 }) };
        }
        if (b === Action.Heavy) {
          if (s.air) return { move: mk(c, SkillKind.Normal, [ref(Skill.KaleidoscopicParadeMidAirHeavyAttack)], Action.Heavy, [Action.Heavy]), state: at('parade', {}, { leaps: 0 }) };
          const rows = [ref(Skill.KaleidoscopicParadeGroundHeavyAttack), ref(Skill.KaleidoscopicParadeGraffitiBlast)];
          return { move: mk(c, SkillKind.Normal, rows, Action.Heavy, [Action.Heavy]), state: at('parade', {}, { ...add(Skill.KaleidoscopicParadeGroundHeavyAttack, Lumiflow), leaps: 0 }) };
        }
        if (b === Action.Skill) {
          const hold = (option ?? 0) === 1;
          const choice: Choice = { label: 'Resonance Skill', options: ['Additive Color', 'Hold: Lynae-Style Palettes (exits Kaleidoscopic Parade)'], value: hold ? 1 : 0 };
          if (hold) return { move: mk(c, SkillKind.Skill, [ref(Skill.LynaeStylePalettes)], Action.Skill, [Action.Skill], { cast: true, choice }), state: at('base', { next: 1 }, { ...set(Lumiflow, 0), ...set(TrueColor, 0), leaps: 0 }) };
          return { move: mk(c, SkillKind.Skill, [ref(Skill.AdditiveColor)], Action.Skill, [Action.Skill], { cast: true, choice }), state: at('parade', { next: 1 }, { ...add(Skill.AdditiveColor, Lumiflow), leaps: 0 }) };
        }
      } else {
        if (b === Action.Basic) {
          if (r.vivid) return { move: mk(c, SkillKind.Liberation, [ref(Skill.BasicAttackToAVividTomorrow)], Action.Basic, [Action.Basic]), state: at('base', {}) };
          if (s.air) return { move: mk(c, SkillKind.Normal, [ref(Skill.MidAirAttack)], Action.Air, [Action.Basic]), state: at('base', {}, add(Skill.MidAirAttack, Overflow)) };
          const n = s.next !== undefined ? s.next : s.family === 'base' ? s.stage % 3 : 0;
          return { move: mk(c, SkillKind.Normal, [ref(base[n])], Action.Basic, [Action.Basic]), state: at('base', { stage: n + 1 }, add(base[n], Overflow)) };
        }
        if (b === Action.Heavy) {
          const line = Skill.BasicAttackSparkCollisionLv3;
          const warn = get(Overflow) < spendOf(line, Overflow) ? `Spark Collision needs ${spendOf(line, Overflow)} Overflow (has ${Math.round(get(Overflow))})` : undefined;
          return { move: mk(c, SkillKind.Normal, [ref(line)], Action.Heavy, [Action.Heavy], { warn, special: true }), state: at('parade', {}, { ...set(Overflow, 0), ...set(Lumiflow, Lumiflow.max), leaps: 0 }) };
        }
        if (b === Action.Skill) return { move: mk(c, SkillKind.Skill, [ref(Skill.LynaeStylePalettes)], Action.Skill, [Action.Skill], { cast: true }), state: at('base', { next: 1 }, add(Skill.LynaeStylePalettes, Overflow)) };
      }
      const out = g.press(s, b);
      return { move: out.move, state: b === Action.Echo ? s : at(form, {}) };
    },
  };
}
