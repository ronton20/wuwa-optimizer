import type { Character } from '../../../data/types';
import { atSequence, gainOf, gauge, resourcesAt, spendOf, type SkillLine, using } from '../define';
import { mk, ref, genericMachine, BASE_BUTTONS, JUMP, jump, type Machine, type MachineState } from '../../rotation/machine';
import { Action, SkillKind } from '../../enums';
import { Resource } from './resources';
import { Skill as Skills } from './skills';

const { VoidParticle, ConformalCharge } = Resource;
/** Inherent Vestiges of Falsehood: entering combat in Stagecraft Form, at least this many (S3: the max) */
const START = { darkCores: 2, voidParticle: 20 };
/** Erosion Field: lasts 30 s, a tick every 4 s (S4: 3 s); all its ticks count at the Liberation */
const EROSION_FIELD = { seconds: 30, every: 4, everyAtS4: 3 };

/**
 * Denia. What each line gives and costs is on the line (skills.ts). Stagecraft Form: Basic 1-4 and Phantom Bubble give
 * Void Particle, Intro It's Been A While! Void Particle and a Dark Core (chains into Stage 4). Liberation Final Act -
 * Stagecraft Form → Breakdown Form (Entropy Shift: Breakdown Form). Breakdown Form: Basic 1-4 build Conformal Charge
 * (data, special[2]; twice as fast while holding Void Particle, which they consume and which gives them +50%), Skill is
 * Beckon, or with Dark Cores Banish Stage 1 then Stage 2 (consumes all Dark Cores, +150% each, gives Conformal Charge).
 * Liberation at full Conformal Charge: Final Act - Breakdown Form (consumes it and the Void Particle; Erosion Field, its
 * ticks over 30 s counted at the cast) → Stagecraft Form. Entering combat in Stagecraft: START (S3: the max). Not timed: Dark Cores every 12 s and Void Particle per second in Entropy Shift.
 */
export function deniaMachine(c: Character, sequence = 0): Machine {
  const Skill = atSequence(Skills, sequence);
  const g = genericMachine(c);
  const { DarkCore } = resourcesAt(Resource, sequence);
  const R = (s: MachineState) => ({ void: 0, charge: 0, cores: 0, banish: 0, ...s.res });
  const stage = [Skill.BasicAttackStagecraftFormStage1, Skill.BasicAttackStagecraftFormStage2, Skill.BasicAttackStagecraftFormStage3, Skill.BasicAttackStagecraftFormStage4];
  const brk = [Skill.BasicAttackBreakdownFormStage1, Skill.BasicAttackBreakdownFormStage2, Skill.BasicAttackBreakdownFormStage3, Skill.BasicAttackBreakdownFormStage4];
  const air = [Skill.MidAirAttackBreakdownFormStage1, Skill.MidAirAttackBreakdownFormStage2, Skill.MidAirAttackBreakdownFormStage3, Skill.MidAirAttackBreakdownFormStage4];
  const ticks = Math.floor(EROSION_FIELD.seconds / (sequence >= 4 ? EROSION_FIELD.everyAtS4 : EROSION_FIELD.every));
  const hints: Record<string, string> = {
    basic: 'Stagecraft: Basic 1-4 (Void Particle) · Breakdown: Basic 1-4 (Conformal Charge, faster with Void Particle) · after Banish Stage 1: Stage 2',
    skill: 'Stagecraft: Phantom Bubble (+25 Void Particle) · Breakdown: Beckon, or Banish with Dark Cores (press again: Stage 2)',
    liberation: 'Final Act - Stagecraft Form (→ Breakdown Form) · Final Act - Breakdown Form at 100 Conformal Charge (Erosion Field, → Stagecraft Form)',
  };
  return {
    buttons: [...BASE_BUTTONS.map((b) => ({ ...b, hint: hints[b.id] ?? b.hint })), JUMP],
    exact: g.exact,
    initial: () => ({ stage: 0, family: 'stage', form: 'stage', res: { [DarkCore.key]: sequence >= 3 ? DarkCore.max : START.darkCores, [VoidParticle.key]: sequence >= 3 ? VoidParticle.max : START.voidParticle } }),
    swappedOut: (s) => ({ ...s, stage: 0, next: undefined, air: false, res: { ...R(s), banish: 0 } }),
    gauges: (s) => {
      const r = R(s);
      const { get } = using(r);
      return [...(s.form === 'break' ? [gauge(ConformalCharge, Math.round(get(ConformalCharge)))] : []), gauge(VoidParticle, Math.round(get(VoidParticle))), gauge(DarkCore, get(DarkCore))];
    },
    press: (s, b) => {
      const form = s.form ?? 'stage';
      const r = R(s);
      const { get, plus, set } = using(r);
      const at = (f: string, patch: Partial<MachineState>, res: Record<string, number> = {}): MachineState => ({ stage: 0, family: f, form: f, air: false, ...patch, res: { ...r, banish: 0, ...res } });
      const levels = { 'c.den.breakdown': form === 'break' ? 1 : 0, 'c.den.void': form === 'break' && get(VoidParticle) > 0 ? 1 : 0 };
      const voidUp = (line: SkillLine) => plus(VoidParticle, gainOf(line, VoidParticle));
      if (b === Action.Jump) return jump(s);
      if (form === 'break') {
        // Normal Attacks build it twice as fast while she holds Void Particle
        const charge = (line: SkillLine) => plus(ConformalCharge, gainOf(line, ConformalCharge) * (line.kind === SkillKind.Normal && get(VoidParticle) > 0 ? 2 : 1));
        if ((b === Action.Basic || b === Action.Skill) && r.banish) {
          const row = Skill.BanishBreakdownFormStage2;
          return {
            move: { ...mk(c, SkillKind.Skill, [ref(row)], Action.Skill, [Action.Skill], { levels: { ...levels, 'c.den.cores': get(DarkCore) } }), label: `Banish - Breakdown Form Stage 2 (${get(DarkCore)} Dark Core${get(DarkCore) === 1 ? '' : 's'})` },
            state: at('break', {}, { ...set(DarkCore, 0), ...charge(row) }),
          };
        }
        // in the air: Mid-air Attack - Breakdown Form Stages 1-4
        if (b === Action.Basic && s.air) {
          const n = s.family === 'breakAir' ? s.stage % 4 : 0;
          return { move: mk(c, SkillKind.Normal, [ref(air[n])], Action.Air, [Action.Basic], { levels }), state: at('break', { stage: n + 1, family: 'breakAir', air: n < 3 }, { ...charge(air[n]), ...plus(VoidParticle, -spendOf(air[n], VoidParticle)) }) };
        }
        if (b === Action.Basic) {
          const n = s.next !== undefined ? s.next : s.family === 'break' ? s.stage % 4 : 0;
          return { move: mk(c, SkillKind.Normal, [ref(brk[n])], Action.Basic, [Action.Basic], { levels }), state: at('break', { stage: n + 1 }, { ...charge(brk[n]), ...plus(VoidParticle, -spendOf(brk[n], VoidParticle)) }) };
        }
        if (b === Action.Heavy) return { move: mk(c, SkillKind.Normal, [ref(Skill.HeavyAttackBreakdownForm)], Action.Heavy, [Action.Heavy], { levels }), state: at('break', {}, charge(Skill.HeavyAttackBreakdownForm)) };
        if (b === Action.Skill) {
          if (get(DarkCore) > 0) return { move: mk(c, SkillKind.Skill, [ref(Skill.BanishBreakdownFormStage1)], Action.Skill, [Action.Skill], { cast: true, levels }), state: { ...at('break', {}), res: { ...r, banish: 1 } } };
          return { move: mk(c, SkillKind.Skill, [ref(Skill.BeckonBreakdownForm)], Action.Skill, [Action.Skill], { cast: true, levels }), state: at('break', {}, charge(Skill.BeckonBreakdownForm)) };
        }
        if (b === Action.Liberation) {
          const need = spendOf(Skill.FinalActBreakdownForm, ConformalCharge);
          const warn = get(ConformalCharge) < need ? `Final Act - Breakdown Form needs ${need} Conformal Charge (has ${Math.round(get(ConformalCharge))})` : undefined;
          const rows = [ref(Skill.FinalActBreakdownForm), { ...ref(Skill.ErosionFieldPerTick), times: ticks }];
          return {
            move: { ...mk(c, SkillKind.Liberation, rows, Action.Liberation, [Action.Liberation], { cast: true, warn, special: true, levels }), label: `Resonance Liberation - Final Act - Breakdown Form + Erosion Field ×${ticks} (30 s)` },
            state: at('stage', {}, { ...set(ConformalCharge, 0), ...set(VoidParticle, 0) }),
          };
        }
        if (b === Action.Intro) return { move: mk(c, SkillKind.Intro, [ref(Skill.KnockKnock)], Action.Intro, [Action.Intro], { cast: true, levels: { ...levels, 'c.den.breakdown': 1 } }), state: at('break', {}, { ...plus(VoidParticle, gainOf(Skill.KnockKnock, VoidParticle)), ...plus(DarkCore, gainOf(Skill.KnockKnock, DarkCore)) }) };
        const out = g.press(s, b);
        return { move: out.move, state: b === Action.Echo || b === Action.Outro ? s : at('break', {}) };
      }
      // Stagecraft Form
      if (b === Action.Basic) {
        const n = s.next !== undefined ? s.next : s.family === 'stage' ? s.stage % 4 : 0;
        return { move: mk(c, SkillKind.Normal, [ref(stage[n])], Action.Basic, [Action.Basic], { levels }), state: at('stage', { stage: n + 1 }, voidUp(stage[n])) };
      }
      if (b === Action.Heavy) return { move: mk(c, SkillKind.Normal, [ref(Skill.HeavyAttackStagecraftForm)], Action.Heavy, [Action.Heavy], { levels }), state: at('stage', {}, voidUp(Skill.HeavyAttackStagecraftForm)) };
      if (b === Action.Skill) return { move: mk(c, SkillKind.Skill, [ref(Skill.PhantomBubbleStagecraftForm)], Action.Skill, [Action.Skill], { cast: true, levels }), state: at('stage', {}, voidUp(Skill.PhantomBubbleStagecraftForm)) };
      if (b === Action.Liberation) return { move: mk(c, SkillKind.Liberation, [ref(Skill.FinalActStagecraftForm)], Action.Liberation, [Action.Liberation], { cast: true, levels }), state: at('break', {}) };
      if (b === Action.Intro) return { move: mk(c, SkillKind.Intro, [ref(Skill.ItsBeenAWhile)], Action.Intro, [Action.Intro], { cast: true, levels }), state: at('stage', { next: 3 }, { ...voidUp(Skill.ItsBeenAWhile), ...plus(DarkCore, gainOf(Skill.ItsBeenAWhile, DarkCore)) }) };
      const out = g.press(s, b);
      return { move: out.move, state: b === Action.Echo || b === Action.Outro ? s : at('stage', {}) };
    },
  };
}
