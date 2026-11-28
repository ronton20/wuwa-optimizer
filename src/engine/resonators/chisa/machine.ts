import type { Character } from '../../../data/types';
import { gainOf, gauge, using, type SkillLine } from '../define';
import { mk, ref, genericMachine, BASE_BUTTONS, type Machine, type MachineState, type Choice } from '../../rotation/machine';
import { Action, SkillKind } from '../../enums';
import { Value } from './enums';
import { Resource } from './resources';
import { Skill } from './skills';

const { RingOfChainsaw } = Resource;

/**
 * Chisa. What each line gives and costs is on the line (skills.ts). Basic string: Stage 1 → Stage 2 → Rending Lunge → Death Snip (a press during it: Death Snip Additional DMG)
 * → Thread Withdrawn. Eye of Unraveling chains into Rending Lunge. Ring of Chainsaw (max 100): Normal Attacks and Eye
 * of Unraveling restore it on hit (game data per hit), so do her Liberation and Intro. When full, on the ground, Skill is
 * Serrated Loop: Chainsaw Mode, chained into Sawring - Blitz Stage 2. In Chainsaw Mode Basic is Sawring - Blitz 1 → 2 →
 * 3 (they spend Ring of Chainsaw, game data per hit), then Sawring - Eradication: its multiplier gets 2.59% per Ring
 * spent (×2.2 in Woven Myriad - Convergence, ×2.2 more at S3), and it ends Chainsaw Mode and Convergence.
 * Liberation: Woven Myriad - Convergence (Sawring multipliers +120%) until Eradication.
 */
export function chisaMachine(c: Character, sequence = 0): Machine {
  const g = genericMachine(c);
  const R = (s: MachineState) => ({ ring: 0, spent: 0, saw: 0, conv: 0, snip: 0, ...s.res });
  const ground = [Skill.Stage1, Skill.Stage2, Skill.RendingLunge, Skill.DeathSnip, Skill.ThreadWithdrawn];
  const blitz = [Skill.SawringBlitzStage1, Skill.SawringBlitzStage2, Skill.SawringBlitzStage3];
  const hints: Record<string, string> = {
    basic: 'Stage 1-2 → Rending Lunge → Death Snip (press again: Additional DMG) → Thread Withdrawn · Chainsaw Mode: Sawring - Blitz 1-3, then Eradication',
    skill: 'Eye of Unraveling (chains into Rending Lunge) · Serrated Loop at 100 Ring of Chainsaw (Chainsaw Mode)',
    liberation: 'Moment of Nihility: +40 Ring of Chainsaw, Woven Myriad - Convergence until Eradication',
  };
  return {
    buttons: BASE_BUTTONS.map((b) => ({ ...b, hint: hints[b.id] ?? b.hint })),
    exact: g.exact,
    initial: () => ({ stage: 0, family: 'ground', form: 'normal', res: {} }),
    swappedOut: (s) => ({ ...s, stage: 0, next: undefined, res: { ...R(s), snip: 0 } }),
    gauges: (s) => [gauge(RingOfChainsaw, Math.round(using(R(s)).get(RingOfChainsaw)))],
    press: (s, b, option) => {
      const r = R(s);
      const { get, plus, set } = using(r);
      const at = (patch: Partial<MachineState>, res: Record<string, number> = {}): MachineState => ({ stage: 0, family: 'ground', form: r.saw ? 'saw' : 'normal', ...patch, res: { ...r, ...res } });
      const saw = (patch: Partial<MachineState>, res: Record<string, number> = {}): MachineState => ({ ...at({ family: 'saw', ...patch }, res), form: 'saw' });
      const ring = (line: SkillLine) => plus(RingOfChainsaw, gainOf(line, RingOfChainsaw));
      const conv = { 'c.chisa.conv': r.conv };
      if (b === Action.Basic && r.saw) {
        const n = s.next !== undefined ? s.next : s.family === 'saw' ? s.stage : 0;
        if (n < 3) {
          // tapped (not held), Stage 2 and 3 end in Discordance / Falltone (seen: 304s after the 902s in the owner's clip)
          const tail = n === 1 ? Skill.SawringBlitzStage2Discordance : n === 2 ? Skill.SawringBlitzStage3Falltone : undefined;
          const rows = [blitz[n], ...(tail ? [tail] : [])];
          const used = rows.reduce((a, x) => a - gainOf(x, RingOfChainsaw), 0);
          const label = `Sawring - Blitz Stage ${n + 1}${tail ? ` + ${n === 1 ? 'Discordance' : 'Falltone'}` : ''}`;
          return {
            move: { ...mk(c, SkillKind.Forte, rows.map((x) => ref(x)), Action.Basic, [Action.Basic], { levels: conv }), label },
            state: saw({ stage: n + 1 }, { ...plus(RingOfChainsaw, -used), spent: Math.min(RingOfChainsaw.max, r.spent + used) }),
          };
        }
        // Eradication: +2.59% per Ring of Chainsaw spent, that bonus +120% in Convergence and +120% at S3
        const times = Math.round(r.spent * (1 + 1.2 * r.conv + (sequence >= 3 ? 1.2 : 0)));
        const row = ref(Skill.SawringEradication, times ? { bonus: { row: Value.BonusDMGMultiplierPerRingOfChainsaw, times } } : {});
        return {
          move: { ...mk(c, SkillKind.Forte, [row], Action.Basic, [Action.Basic], { levels: conv }), label: `Sawring - Eradication (${Math.round(r.spent)} Ring of Chainsaw spent)` },
          state: { ...at({}, { ...set(RingOfChainsaw, 0), spent: 0, saw: 0, conv: 0 }), form: 'normal' },
        };
      }
      if (b === Action.Basic && s.air) return { move: mk(c, SkillKind.Normal, [ref(Skill.HangingFinality)], Action.Air, [Action.Basic]), state: at({ next: 3, air: false }, ring(Skill.HangingFinality)) };
      if (b === Action.Basic) {
        // a press during Death Snip is its Additional DMG
        if (r.snip) return { move: mk(c, SkillKind.Normal, [ref(Skill.DeathSnipAdditional)], Action.Basic, [Action.Basic], { special: true }), state: at({ next: 4 }, { ...ring(Skill.DeathSnipAdditional), snip: 0 }) };
        const n = s.next !== undefined ? s.next : s.family === 'ground' ? s.stage % ground.length : 0;
        return { move: mk(c, SkillKind.Normal, [ref(ground[n])], Action.Basic, [Action.Basic]), state: at({ stage: n + 1 }, { ...ring(ground[n]), snip: n === 3 ? 1 : 0 }) };
      }
      if (b === Action.Heavy) {
        if (r.saw) return { move: mk(c, SkillKind.Normal, [], Action.Heavy, [], { label: 'Heavy Attack', warn: 'No Heavy Attack in Chainsaw Mode' }), state: s };
        return { move: mk(c, SkillKind.Normal, [ref(Skill.HeavyAttack)], Action.Heavy, [Action.Heavy]), state: at({ air: true }, ring(Skill.HeavyAttack)) };
      }
      if (b === Action.Skill) {
        // Serrated Loop needs a full Ring of Chainsaw; the step can force it (with a warning) when the count runs short
        const loop = !r.saw && !s.air && (option ?? (get(RingOfChainsaw) >= RingOfChainsaw.max ? 1 : 0)) === 1;
        const choice: Choice | undefined = r.saw || s.air ? undefined : { label: 'Resonance Skill', options: ['Eye of Unraveling', 'Serrated Loop'], value: loop ? 1 : 0 };
        if (loop) {
          const warn = get(RingOfChainsaw) < RingOfChainsaw.max ? `Serrated Loop needs ${RingOfChainsaw.max} Ring of Chainsaw (has ${Math.round(get(RingOfChainsaw))})` : undefined;
          return { move: mk(c, SkillKind.Skill, [ref(Skill.SerratedLoop)], Action.Skill, [Action.Skill], { cast: true, choice, warn, special: true }), state: saw({ next: 1 }, { saw: 1, spent: 0, ...set(RingOfChainsaw, RingOfChainsaw.max) }) };
        }
        // not in Chainsaw Mode it chains into Rending Lunge; in Chainsaw Mode into Sawring - Blitz Stage 2
        const eye = mk(c, SkillKind.Skill, [ref(Skill.EyeOfUnraveling)], Action.Skill, [Action.Skill], { cast: true, ...(choice ? { choice } : {}) });
        return { move: eye, state: r.saw ? saw({ next: 1 }) : at({ next: 2, air: false }, ring(Skill.EyeOfUnraveling)) };
      }
      if (b === Action.Liberation || b === Action.Intro) {
        const lib = b === Action.Liberation;
        const line = lib ? Skill.MomentOfNihility : Skill.ReverberanceReturn;
        const move = mk(c, line.kind, [ref(line)], b, [b], { cast: true });
        const res = { ...ring(line), ...(lib ? { conv: 1 } : {}) };
        return { move, state: r.saw ? saw(lib ? { stage: s.stage } : { next: 1 }, res) : at({ next: 1 }, res) };
      }
      const out = g.press(s, b);
      return { move: out.move, state: b === Action.Echo || b === Action.Outro ? s : out.state };
    },
  };
}
