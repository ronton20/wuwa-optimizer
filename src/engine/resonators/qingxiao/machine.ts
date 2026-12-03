import { When } from './enums';
import type { Character } from '../../../data/types';
import { atSequence, gainOf, gauge, spendOf, type SkillLine, using } from '../define';
import { mk, ref, genericMachine, BASE_BUTTONS, JUMP, jump, type Machine, type MachineState } from '../../rotation/machine';
import { Action, SkillKind } from '../../enums';
import { Resource } from './resources';
import { Skill as Skills } from './skills';

const { QinHeart, SwordCadence, HeartSwordIntent } = Resource;

/**
 * Qingxiao. What each line gives and costs is on the line (skills.ts). Stringblade Basic 1-4: Stage 1 and 4 are Sheathed Stance (Qin Heart), 2 and 3 Drawn Stance (Sword Cadence),
 * per hit from the game data (HitTerm.special[0] / [1], stored ×100), doubled by Heaven's Clarity (on at the start of the
 * fight and after her Liberation). Severing Note: Judgement gives Qin Heart (more with Resonant Chime from her Intro),
 * chains into Stage 4; during Stage 2 / 3 the Skill is Severing Note: Ascendant (Drawn). Heavy at full Qin Heart and
 * Sword Cadence: Heavy Attack - Stringblade, enters Ephemeral Transcendence (no Qin Heart / Sword Cadence there).
 * In it: Basic 1-4 (+100% multiplier until Heaven's Reckoning is ready) build Heart Sword Intent; Heavy at 100 is
 * Heaven's Reckoning (+100% after a Heavy Attack - Stringblade with Heaven's Clarity), which ends it and Heaven's Clarity.
 * Jump, then Basic: Mid-air Stringblade 1, 2; Skill in the air: Mid-air 3 (lands; Basic → Stage 3).
 */
export function qingxiaoMachine(c: Character, sequence = 0): Machine {
  const Skill = atSequence(Skills, sequence);
  const g = genericMachine(c);
  const R = (s: MachineState) => ({ qin: 0, cadence: 0, et: 0, intent: 0, clarity: 1, chime: 0, enhanced: 0, ...s.res });
  const string = [Skill.BasicAttackStringbladeStage1, Skill.BasicAttackStringbladeStage2, Skill.BasicAttackStringbladeStage3, Skill.BasicAttackStringbladeStage4];
  const etRows = [Skill.BasicAttackEphemeralTranscendenceStage1, Skill.BasicAttackEphemeralTranscendenceStage2, Skill.BasicAttackEphemeralTranscendenceStage3, Skill.BasicAttackEphemeralTranscendenceStage4];
  const hints: Record<string, string> = {
    basic: 'Stringblade 1-4 (1, 4: Qin Heart · 2, 3: Sword Cadence) · Ephemeral Transcendence: its Basic 1-4 (Heart Sword Intent) · in the air: Mid-air 1, 2',
    heavy: 'Heavy Attack - Stringblade at full Qin Heart and Sword Cadence · Heaven\'s Reckoning at 100 Heart Sword Intent',
    skill: 'Severing Note: Judgement (+45 Qin Heart, then Stage 4) · Ascendant during Stage 2 / 3 · Mid-air 3 in the air',
  };
  return {
    buttons: [...BASE_BUTTONS.map((b) => ({ ...b, hint: hints[b.id] ?? b.hint })), JUMP],
    exact: g.exact,
    initial: () => ({ stage: 0, family: 'string', form: 'normal', res: {} }),
    // switching ends the Heaven's Reckoning enhancement
    swappedOut: (s) => ({ ...s, stage: 0, next: undefined, air: false, res: { ...R(s), enhanced: 0 } }),
    gauges: (s) => {
      const r = R(s);
      const { get } = using(r);
      return r.et ? [gauge(HeartSwordIntent, get(HeartSwordIntent))] : [gauge(QinHeart, Math.round(get(QinHeart))), gauge(SwordCadence, Math.round(get(SwordCadence)))];
    },
    press: (s, b) => {
      const r = R(s);
      const { get, plus, set } = using(r);
      const at = (patch: Partial<MachineState>, res: Record<string, number> = {}): MachineState => ({ stage: 0, family: r.et ? 'et' : 'string', form: r.et ? 'et' : 'normal', air: false, ...patch, res: { ...r, ...res } });
      // Qin Heart / Sword Cadence from a row's hits (game data ×100), doubled by Heaven's Clarity; none in Ephemeral Transcendence
      const gain = (line: SkillLine) => {
        if (r.et) return {};
        const k = r.clarity ? 2 : 1;
        return { ...plus(QinHeart, gainOf(line, QinHeart) * k), ...plus(SwordCadence, gainOf(line, SwordCadence) * k) };
      };
      const et = { 'c.qing.et': r.et && get(HeartSwordIntent) < HeartSwordIntent.max ? 1 : 0 };
      if (b === Action.Jump) return jump(s);
      if (b === Action.Basic && r.et) {
        const n = s.family === 'et' ? s.stage % 4 : 0;
        return { move: mk(c, SkillKind.Forte, [ref(etRows[n])], Action.Basic, [Action.Basic], { levels: et }), state: at({ stage: n + 1, family: 'et', air: !!s.air }, plus(HeartSwordIntent, gainOf(etRows[n], HeartSwordIntent))) };
      }
      if (b === Action.Basic && s.air) {
        // up to 3 mid-air attacks; Stage 3 lands her, then Basic is Stringblade Stage 3
        const n = s.family === 'air' ? Math.min(s.stage, 2) : 0;
        const row = [Skill.MidAirAttackStringbladeStage1, Skill.MidAirAttackStringbladeStage2, Skill.MidAirAttackStringbladeStage3][n];
        return { move: mk(c, SkillKind.Normal, [ref(row)], Action.Air, [Action.Basic]), state: n < 2 ? at({ stage: n + 1, family: 'air', air: true }, gain(row)) : at({ next: 2 }, gain(row)) };
      }
      if (b === Action.Basic) {
        const n = s.next !== undefined ? s.next : s.family === 'string' ? s.stage % 4 : 0;
        return { move: mk(c, SkillKind.Normal, [ref(string[n])], Action.Basic, [Action.Basic]), state: at({ stage: n + 1 }, gain(string[n])) };
      }
      if (b === Action.Heavy) {
        if (r.et) {
          const need = spendOf(Skill.HeavensReckoningEphemeralTranscendence, HeartSwordIntent);
          const warn = get(HeartSwordIntent) < need ? `Heaven's Reckoning needs ${need} Heart Sword Intent (has ${get(HeartSwordIntent)})` : undefined;
          return {
            move: mk(c, SkillKind.Forte, [ref(Skill.HeavensReckoningEphemeralTranscendence)], Action.Heavy, [Action.Heavy], { warn, levels: { 'c.qing.hr': r.enhanced }, special: true }),
            state: { ...at({}, { et: 0, ...set(HeartSwordIntent, 0), clarity: 0, enhanced: 0 }), form: 'normal', family: 'string' },
          };
        }
        const HEAVY = Skill.HeavyAttackStringblade;
        const warn = get(QinHeart) < spendOf(HEAVY, QinHeart) || get(SwordCadence) < spendOf(HEAVY, SwordCadence) ? `Heavy Attack - Stringblade needs full Qin Heart and Sword Cadence (has ${Math.round(get(QinHeart))} / ${Math.round(get(SwordCadence))})` : undefined;
        // Forte: Heavy Attack - Stringblade inflicts 3 Mindlock on the target (S2: 6); rotation/tune.ts counts them
        return { move: mk(c, SkillKind.Normal, [ref(HEAVY)], Action.Heavy, [Action.Heavy], { warn, special: true, tags: { mindlock: sequence >= 2 ? 6 : 3 } }), state: { ...at({ air: true }, { ...set(QinHeart, 0), ...set(SwordCadence, 0), et: 1, ...set(HeartSwordIntent, 0), enhanced: r.clarity }), form: 'et', family: 'et' } };
      }
      if (b === Action.Skill) {
        if (s.air && !r.et) {
          const row = Skill.MidAirAttackStringbladeStage3;
          return { move: mk(c, SkillKind.Normal, [ref(row)], Action.Air, [Action.Basic]), state: at({ next: 2 }, gain(row)) };
        }
        if (!r.et && s.family === 'string' && (s.stage === 2 || s.stage === 3)) {
          const row = Skill.SeveringNoteAscendant;
          return { move: mk(c, SkillKind.Skill, [ref(row)], Action.Skill, [Action.Skill]), state: at({ air: true, family: 'air' }, gain(row)) };
        }
        const qin = r.et ? {} : plus(QinHeart, gainOf(Skill.SeveringNoteJudgement, QinHeart, r.chime ? When.ResonantChime : undefined));
        return { move: mk(c, SkillKind.Skill, [ref(Skill.SeveringNoteJudgement)], Action.Skill, [Action.Skill], { cast: true }), state: at(r.et ? {} : { next: 3 }, { ...qin, chime: 0 }) };
      }
      if (b === Action.Liberation) return { move: mk(c, SkillKind.Liberation, [ref(Skill.BillowsBeneathHeaven)], Action.Liberation, [Action.Liberation], { cast: true }), state: at({}, { clarity: 1 }) };
      // she ends the Intro in the air: Basic after it is Mid-air Stringblade 1 (Prydwen's rotation: Intro → Mid-air 1, 2, 3)
      if (b === Action.Intro) return { move: mk(c, SkillKind.Intro, [ref(Skill.TonalityShift)], Action.Intro, [Action.Intro], { cast: true }), state: at({ air: true }, { ...plus(SwordCadence, gainOf(Skill.TonalityShift, SwordCadence)), chime: 1 }) };
      const out = g.press(s, b);
      return { move: out.move, state: b === Action.Echo || b === Action.Outro ? s : at({}) };
    },
  };
}
