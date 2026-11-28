import type { Character } from '../../../data/types';
import { gainOf, gauge, spendOf, using, type SkillLine } from '../define';
import { mk, ref, genericMachine, BASE_BUTTONS, JUMP, jump, type Machine, type MachineState, type TimingKind, type GameEvent } from '../../rotation/machine';
import { Action, SkillKind } from '../../enums';
import { Resource } from './resources';
import { Skill } from './skills';

const { SwordOfDivinity, SwordOfDiscord, SwordOfVirtue, Conviction } = Resource;
/** Fleurdelys' moves (her Forte rows) and Cartethyia's own Basic string / plunge */
const FLEUR_BASIC = [Skill.BasicAttackStage1, Skill.BasicAttackStage2, Skill.BasicAttackStage3, Skill.BasicAttackStage4, Skill.BasicAttackStage5];
const FLEUR_AIR = [Skill.MidAirAttack1, Skill.MidAirAttack2];
const CARTE_BASIC = [Skill.Stage1, Skill.Stage2, Skill.Stage3, Skill.Stage4];
const PLUNGE = [Skill.MidAirAttack, Skill.MidAirAttack1SwordShadowRecalled, Skill.MidAirAttack2SwordShadowsRecalled, Skill.MidAirAttack3SwordShadowsRecalled];

/**
 * Cartethyia. What each line gives and costs is on the line (skills.ts). Basic 1-4 (Stage 4 summons Sword of Divinity's Shadow), Heavy and Intro summon Sword of Discord's Shadow,
 * Skill summons Sword of Virtue's Shadow and leaves her in the air. Her plunge (Basic in the air) recalls them all
 * (the "N Sword Shadows Recalled" row) for Heart of Virtue / Mandate of Divinity / Power of Discord, then Basic is
 * Stage 2. Liberation - A Knight's Heartfelt Prayers: Fleurdelys (Manifest, Conviction 0).
 * Fleurdelys: Basic 1-5, mid-air 1-2, Skill Sword to Answer Waves' Call then May Tempest Break the Tides (chains into
 * Stage 3), Heavy then Basic = Enhanced Heavy. Liberation at full Conviction is Blade of Howling Squall (ends Manifest);
 * below it, Avatar swaps to the other form (Cartethyia's Stage 2 / Fleurdelys' Stage 2) without ending Manifest.
 */
export function cartethyiaMachine(c: Character): Machine {
  const g = genericMachine(c);
  const R = (s: MachineState) => ({ divinity: 0, discord: 0, virtue: 0, heart: 0, mandate: 0, power: 0, manifest: 0, conviction: 0, tempest: 0, enhanced: 0, ...s.res });
  const hints: Record<string, string> = {
    basic: 'Cartethyia: Stage 1-4 (4 summons a Sword Shadow) · in the air: plunge, recalling the Sword Shadows · Fleurdelys: Stage 1-5, mid-air 1-2, after Heavy: Enhanced Heavy',
    heavy: 'Cartethyia: summons a Sword Shadow · Fleurdelys: Heavy (then Basic: Enhanced Heavy)',
    skill: "Cartethyia: summons a Sword Shadow, leaves her in the air · Fleurdelys: Sword to Answer Waves' Call, then May Tempest Break the Tides",
    liberation: 'Fleurdelys (Manifest) · Blade of Howling Squall at 120 Conviction · otherwise swaps form (Avatar)',
  };
  return {
    buttons: [...BASE_BUTTONS.map((b) => ({ ...b, hint: hints[b.id] ?? b.hint })), JUMP],
    exact: g.exact,
    initial: () => ({ stage: 0, family: 'carte', form: 'carte', res: {} }),
    swappedOut: (s) => ({ ...s, stage: 0, next: undefined, air: false, res: { ...R(s), tempest: 0, enhanced: 0 } }),
    gauges: (s) => {
      const r = R(s);
      const { get } = using(r);
      return s.form === 'fleur' ? [gauge(Conviction, get(Conviction))] : [{ label: 'Sword Shadows', value: get(SwordOfDivinity) + get(SwordOfDiscord) + get(SwordOfVirtue), max: 3 }];
    },
    press: (s, b) => {
      const form = s.form ?? 'carte';
      const r = R(s);
      const { get, plus, set } = using(r);
      const at = (f: string, patch: Partial<MachineState>, res: Record<string, number> = {}): MachineState => ({ stage: 0, family: f, form: f, air: false, ...patch, res: { ...r, ...res } });
      if (b === Action.Jump) return jump(s);
      if (form === 'fleur') {
        // named as the game does: "Basic Attack - Fleurdelys Stage 3", "Resonance Skill - May Tempest Break the Tides"
        const fleurName = (row: SkillLine) => row.label.replace(/ DMG$/, '').replace(/^Basic Attack Stage (\d)$/, 'Basic Attack - Fleurdelys Stage $1')
          .replace(/^Mid-air Attack (\d)$/, 'Mid-air Attack - Fleurdelys Stage $1').replace(/^(Enhanced )?Heavy Attack$/, '$1Heavy Attack - Fleurdelys')
          .replace(/^(Sword to Answer Waves' Call|May Tempest Break the Tides)$/, 'Resonance Skill - $1');
        const F = (line: SkillLine, timing: TimingKind, event: GameEvent, patch: Partial<MachineState> = {}, res: Record<string, number> = {}) =>
          ({ move: { ...mk(c, SkillKind.Forte, [ref(line)], timing, [event]), label: fleurName(line) }, state: at('fleur', patch, { ...plus(Conviction, gainOf(line, Conviction)), ...res }) });
        if (b === Action.Basic && s.air) {
          const n = s.family === 'fleur-air' ? s.stage % 2 : 0;
          return F(FLEUR_AIR[n], Action.Air, Action.Basic, { stage: n + 1, family: 'fleur-air', air: true });
        }
        if (b === Action.Basic && r.enhanced) return F(Skill.EnhancedHeavyAttack, Action.Heavy, Action.Heavy, {}, { enhanced: 0 });
        if (b === Action.Basic) {
          const n = s.next !== undefined ? s.next : s.family === 'fleur' ? s.stage % 5 : 0;
          return F(FLEUR_BASIC[n], Action.Basic, Action.Basic, { stage: n + 1 });
        }
        if (b === Action.Heavy) return F(Skill.ForteHeavyAttack, Action.Heavy, Action.Heavy, {}, { enhanced: 1 });
        if (b === Action.Skill) {
          return r.tempest
            ? F(Skill.MayTempestBreakTheTides, Action.Skill, Action.Skill, { next: 2 }, { tempest: 0 })
            : F(Skill.SwordToAnswerWavesCall, Action.Skill, Action.Skill, { air: !!s.air }, { tempest: 1 });
        }
        if (b === Action.Liberation) {
          if (get(Conviction) >= spendOf(Skill.BladeOfHowlingSquall, Conviction)) {
            return { move: mk(c, SkillKind.Liberation, [ref(Skill.BladeOfHowlingSquall)], Action.Liberation, [Action.Liberation], { cast: true, special: true }), state: at('carte', {}, { ...set(Conviction, 0), manifest: 0, heart: 0, mandate: 0, power: 0 }) };
          }
          return { move: { ...mk(c, SkillKind.Normal, [ref(Skill.Stage2)], Action.Basic, [Action.Basic]), label: 'Avatar - Cartethyia (Basic Attack - Cartethyia Stage 2)' }, state: at('carte', { stage: 2 }) };
        }
        if (b === Action.Intro) return { move: mk(c, SkillKind.Intro, [ref(Skill.SwordToCallForFreedom)], Action.Intro, [Action.Intro], { cast: true }), state: at('fleur', { next: 1 }, plus(Conviction, gainOf(Skill.SwordToCallForFreedom, Conviction))) };
        const out = g.press(s, b);
        return { move: out.move, state: b === Action.Echo || b === Action.Outro ? s : at('fleur', {}) };
      }
      // Cartethyia
      if (b === Action.Basic && s.air) {
        const n = get(SwordOfDivinity) + get(SwordOfDiscord) + get(SwordOfVirtue);
        // recalling them: Heart of Virtue / Mandate of Divinity / Power of Discord
        const res = { ...set(SwordOfDivinity, 0), ...set(SwordOfDiscord, 0), ...set(SwordOfVirtue, 0), heart: r.heart || get(SwordOfVirtue), mandate: r.mandate || get(SwordOfDivinity), power: r.power || get(SwordOfDiscord) };
        return { move: { ...mk(c, SkillKind.Normal, [ref(PLUNGE[n])], Action.Air, [Action.Basic]), label: `Mid-air Attack - Cartethyia (${n} Sword Shadow${n === 1 ? '' : 's'} recalled)` }, state: at('carte', { next: 1 }, res) };
      }
      if (b === Action.Basic) {
        const n = s.next !== undefined ? s.next : s.family === 'carte' ? s.stage % 4 : 0;
        return { move: { ...mk(c, SkillKind.Normal, [ref(CARTE_BASIC[n])], Action.Basic, [Action.Basic]), label: `Basic Attack - Cartethyia Stage ${n + 1}` }, state: at('carte', { stage: n + 1 }, plus(SwordOfDivinity, gainOf(CARTE_BASIC[n], SwordOfDivinity))) };
      }
      if (b === Action.Heavy) return { move: { ...mk(c, SkillKind.Normal, [ref(Skill.NormalHeavyAttack)], Action.Heavy, [Action.Heavy]), label: 'Heavy Attack - Cartethyia' }, state: at('carte', { air: !!s.air }, plus(SwordOfDiscord, gainOf(Skill.NormalHeavyAttack, SwordOfDiscord))) };
      if (b === Action.Skill) return { move: { ...mk(c, SkillKind.Skill, [ref(Skill.SwordToBearTheirNames)], Action.Skill, [Action.Skill], { cast: true }), label: 'Resonance Skill - Cartethyia' }, state: at('carte', { air: true }, plus(SwordOfVirtue, gainOf(Skill.SwordToBearTheirNames, SwordOfVirtue))) };
      if (b === Action.Liberation) {
        if (r.manifest) return { move: { ...mk(c, SkillKind.Forte, [ref(Skill.BasicAttackStage2)], Action.Basic, [Action.Basic]), label: 'Avatar - Fleurdelys (Basic Attack - Fleurdelys Stage 2)' }, state: at('fleur', { stage: 2 }) };
        return {
          move: { ...mk(c, SkillKind.Liberation, [], Action.Liberation, [Action.Liberation], { cast: true, named: "A Knight's Heartfelt Prayers" }), label: "Resonance Liberation - A Knight's Heartfelt Prayers" },
          state: at('fleur', {}, { manifest: 1, ...set(Conviction, 0) }),
        };
      }
      if (b === Action.Intro) return { move: mk(c, SkillKind.Intro, [ref(Skill.SwordToMarkTidesTrace)], Action.Intro, [Action.Intro], { cast: true }), state: at('carte', { next: 1 }, plus(SwordOfDiscord, gainOf(Skill.SwordToMarkTidesTrace, SwordOfDiscord))) };
      const out = g.press(s, b);
      return { move: out.move, state: b === Action.Echo || b === Action.Outro ? s : at('carte', {}) };
    },
  };
}
