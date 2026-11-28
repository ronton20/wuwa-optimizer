import type { Character } from '../../../data/types';
import { mk, ref, genericMachine, BASE_BUTTONS, type Machine, type MachineState } from '../../rotation/machine';
import { Action, SkillKind } from '../../enums';
import { Resource } from './resources';
import { Skill as Skills } from './skills';
import { atSequence, gainOf, gauge, spendOf, type SkillLine, using } from '../define';

const { DreamPerfume } = Resource;
/** S3: entering combat gives this much Dream Perfume; her Liberation (no damage line) restores this much Concerto */
const S3 = { perfume: 170, liberationConcerto: 10 };

/**
 * Lily. What each line gives and costs (Dream Perfume, Concerto) is on the line (skills.ts). Basic 1-4 build Dream
 * Perfume; Skill alternates Nightmare Blend (Woven Fairytale → Woven Phantasm) and Reverie Blend. Heavy at full Dream
 * Perfume: Woven Fairytale / Phantasm and its Finale / End (consumes it). Liberation: Slumberland (its Dreambind hits
 * aren't counted), and her next Intro is Eternal Bloom. Intro First Bloom chains into Stage 3. The "once every 20 s"
 * limits aren't timed.
 */
export function lilyMachine(c: Character, sequence = 0): Machine {
  const Skill = atSequence(Skills, sequence);
  const g = genericMachine(c);
  const R = (s: MachineState) => ({ perfume: 0, phantasm: 0, bloom: 0, ...s.res });
  const stages = [Skill.BasicAttackStage1, Skill.BasicAttackStage2, Skill.BasicAttackStage3, Skill.BasicAttackStage4];
  const hints: Record<string, string> = {
    basic: 'Basic 1-4 (Dream Perfume)',
    heavy: 'Woven Fairytale / Phantasm + Finale at 300 Dream Perfume',
    skill: 'Nightmare Blend / Reverie Blend (+130 Dream Perfume, swaps the Woven Heavy)',
    liberation: 'Into the Dream Cradle: Slumberland; the next Intro is Eternal Bloom',
  };
  return {
    buttons: BASE_BUTTONS.map((b) => ({ ...b, hint: hints[b.id] ?? b.hint })),
    exact: g.exact,
    initial: () => ({ stage: 0, family: 'basic', form: 'normal', res: { [DreamPerfume.key]: sequence >= 3 ? S3.perfume : 0 } }),
    swappedOut: (s) => ({ ...s, stage: 0, next: undefined, air: false }),
    gauges: (s) => [gauge(DreamPerfume, Math.round(using(R(s)).get(DreamPerfume)))],
    press: (s, b) => {
      const r = R(s);
      const { get, plus, set } = using(r);
      const at = (patch: Partial<MachineState>, res: Record<string, number> = {}): MachineState => ({ stage: 0, family: 'basic', form: 'normal', air: false, ...patch, res: { ...r, ...res } });
      const perfume = (line: SkillLine) => plus(DreamPerfume, gainOf(line, DreamPerfume));
      if (b === Action.Basic) {
        const n = s.next !== undefined ? s.next : s.family === 'basic' ? s.stage % 4 : 0;
        return { move: mk(c, SkillKind.Normal, [ref(stages[n])], Action.Basic, [Action.Basic]), state: at({ stage: n + 1 }, perfume(stages[n])) };
      }
      if (b === Action.Heavy) {
        const rows = r.phantasm ? [Skill.HeavyAttackWovenPhantasm, Skill.HeavyAttackPhantasmsEnd] : [Skill.HeavyAttackWovenFairytale, Skill.HeavyAttackFairytalesFinale];
        const need = spendOf(rows[0], DreamPerfume);
        const warn = get(DreamPerfume) < need ? `Woven ${r.phantasm ? 'Phantasm' : 'Fairytale'} needs ${need} Dream Perfume (has ${Math.round(get(DreamPerfume))})` : undefined;
        const label = r.phantasm ? "Heavy Attack - Woven Phantasm + Phantasm's End" : "Heavy Attack - Woven Fairytale + Fairytale's Finale";
        return { move: { ...mk(c, SkillKind.Forte, rows.map((x) => ref(x)), Action.Heavy, [Action.Heavy], { warn, special: true }), label }, state: at({}, set(DreamPerfume, 0)) };
      }
      if (b === Action.Skill) {
        const row = r.phantasm ? Skill.ResonanceSkillReverieBlend : Skill.ResonanceSkillNightmareBlend;
        return { move: mk(c, SkillKind.Skill, [ref(row)], Action.Skill, [Action.Skill], { cast: true }), state: at({}, { ...perfume(row), phantasm: r.phantasm ? 0 : 1 }) };
      }
      if (b === Action.Liberation) return { move: { ...mk(c, SkillKind.Liberation, [], Action.Liberation, [Action.Liberation], { cast: true, ...(sequence >= 3 ? { concerto: S3.liberationConcerto } : {}) }), label: 'Resonance Liberation - Into the Dream Cradle' }, state: at({}, { bloom: 1 }) };
      if (b === Action.Intro) {
        if (r.bloom) return { move: mk(c, SkillKind.Intro, [ref(Skill.IntroSkillEternalBloom)], Action.Intro, [Action.Intro], { cast: true, special: true }), state: at({ next: 2 }, { bloom: 0, ...perfume(Skill.IntroSkillEternalBloom) }) };
        return { move: mk(c, SkillKind.Intro, [ref(Skill.IntroSkillFirstBloom)], Action.Intro, [Action.Intro], { cast: true }), state: at({ next: 2 }) };
      }
      const out = g.press(s, b);
      return { move: out.move, state: b === Action.Echo || b === Action.Outro ? s : at({}) };
    },
  };
}
