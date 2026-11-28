import { When } from './enums';
import type { Character } from '../../../data/types';
import { mk, ref, genericMachine, BASE_BUTTONS, type Machine, type MachineState } from '../../rotation/machine';
import { Action, SkillKind } from '../../enums';
import { Resource } from './resources';
import { Skill as Skills } from './skills';
import { atSequence, gainOf, gauge, spendOf, using } from '../define';

const { CloudBreath, FloralEpistle } = Resource;

/**
 * Suisui. What each line gives and costs is on the line (skills.ts). Zephyr Stance: 4-stage Basic and Skill fill Cloud
 * Breath; Skill at full Cloud Breath is Awakening Spring and enters Drizzle Stance (so does her Intro). Drizzle Stance:
 * Basic, Heavy and Skill fill Floral Epistle. Her Outro spends all Floral Epistle (its buffs depend on how much) and
 * leaves Drizzle Stance.
 */
export function suisuiMachine(c: Character, sequence = 0): Machine {
  const Skill = atSequence(Skills, sequence);
  const g = genericMachine(c);
  // Stage 2's label is the game's own typo ("Zephyr StanceStage 2")
  const zephyr = [Skill.BasicAttackZephyrStanceStage1, Skill.BasicAttackZephyrStanceStage2, Skill.BasicAttackZephyrStanceStage3, Skill.BasicAttackZephyrStanceStage4];
  const drizzle = [Skill.BasicAttackDrizzleStanceStage1, Skill.BasicAttackDrizzleStanceStage2, Skill.BasicAttackDrizzleStanceStage3, Skill.BasicAttackDrizzleStanceStage4];
  const R = (s: MachineState) => ({ cloud: 0, epistle: 0, kingfisher: 0, ...s.res });
  return {
    buttons: [...BASE_BUTTONS.map((b) => ({ ...b, hint: ({ basic: 'Zephyr Stance: +30 Cloud Breath · Drizzle Stance: +150 Floral Epistle', skill: 'Awakening Spring at full Cloud Breath (enters Drizzle Stance)' } as Record<string, string>)[b.id] ?? b.hint }))],
    exact: g.exact,
    initial: () => ({ stage: 0, family: 'zephyr', form: 'zephyr', res: { cloud: 0, epistle: 0 } }),
    // switching ends Kingfisher (S3)
    swappedOut: (s) => ({ ...s, stage: 0, next: undefined, res: { ...R(s), kingfisher: 0 } }),
    gauges: (s) => { const { get } = using(R(s)); return s.form === 'drizzle' ? [gauge(FloralEpistle, get(FloralEpistle))] : [gauge(CloudBreath, get(CloudBreath))]; },
    press: (s, b) => {
      const form = s.form ?? 'zephyr';
      const r = R(s);
      const { get, plus, set } = using(r);
      const at = (f: string, patch: Partial<MachineState>, res: Record<string, number> = {}): MachineState => ({ stage: 0, family: f, form: f, ...patch, res: { ...r, ...res } });
      if (b === Action.Basic) {
        const list = form === 'drizzle' ? drizzle : zephyr;
        const n = s.next !== undefined ? s.next : s.family === form ? s.stage % list.length : 0;
        // S3: Drizzle Stage 4 spends Kingfisher for +350 Floral Epistle and +20 Concerto
        const king = form === 'drizzle' && n === 3 && r.kingfisher > 0;
        const res = form === 'drizzle' ? { ...plus(FloralEpistle, gainOf(list[n], FloralEpistle, king ? When.Kingfisher : undefined)), kingfisher: king ? 0 : r.kingfisher } : plus(CloudBreath, gainOf(list[n], CloudBreath));
        return { move: mk(c, list[n].kind, [ref(list[n])], Action.Basic, [Action.Basic], king ? { special: true } : {}, king ? When.Kingfisher : undefined), state: at(form, { stage: n + 1 }, res) };
      }
      if (b === Action.Heavy && form === 'drizzle') {
        return { move: mk(c, SkillKind.Forte, [ref(Skill.HeavyAttackDrizzleStance)], Action.Heavy, [Action.Heavy]), state: at(form, {}, plus(FloralEpistle, gainOf(Skill.HeavyAttackDrizzleStance, FloralEpistle))) };
      }
      if (b === Action.Skill) {
        // S3: the Drizzle Skill chains into Stage 4 and grants Kingfisher
        if (form === 'drizzle') return { move: mk(c, SkillKind.Skill, [ref(Skill.ResonanceSkillDrizzleStance)], Action.Skill, [Action.Skill]), state: at(form, sequence >= 3 ? { next: 3 } : {}, { ...plus(FloralEpistle, gainOf(Skill.ResonanceSkillDrizzleStance, FloralEpistle)), ...(sequence >= 3 ? { kingfisher: 1 } : {}) }) };
        return get(CloudBreath) >= spendOf(Skill.AwakeningSpring, CloudBreath)
          ? { move: mk(c, SkillKind.Skill, [ref(Skill.AwakeningSpring)], Action.Skill, [Action.Skill], { special: true }), state: at('drizzle', {}, { ...set(CloudBreath, 0), ...set(FloralEpistle, 0) }) }
          : { move: mk(c, SkillKind.Skill, [ref(Skill.ResonanceSkillZephyrStance)], Action.Skill, [Action.Skill]), state: at(form, {}, plus(CloudBreath, gainOf(Skill.ResonanceSkillZephyrStance, CloudBreath))) };
      }
      if (b === Action.Intro) return { move: mk(c, SkillKind.Intro, [ref(Skill.TinklingJade)], Action.Intro, [Action.Intro], { cast: true }), state: at('drizzle', {}, { ...set(CloudBreath, 0), ...set(FloralEpistle, 0) }) };
      if (b === Action.Outro) {
        const o = g.press(s, Action.Outro).move;
        return { move: { ...o, tags: { [FloralEpistle.label]: get(FloralEpistle) }, label: `${o.label} (${get(FloralEpistle)} ${FloralEpistle.label})` }, state: at('zephyr', {}, set(FloralEpistle, 0)) };
      }
      const out = g.press(s, b);
      return { move: out.move, state: b === Action.Echo ? s : at(form, {}) };
    },
  };
}
