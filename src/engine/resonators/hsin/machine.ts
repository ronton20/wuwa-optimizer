import type { Character } from '../../../data/types';
import { atSequence, gainOf, gauge, spendOf, type SkillLine, using } from '../define';
import { mk, ref, genericMachine, BASE_BUTTONS, UNISON_RESPONSE, type Machine, type MachineState, type Move, type TimingKind, type GameEvent } from '../../rotation/machine';
import { Action, SkillKind } from '../../enums';
import { ResonanceMode, When } from './enums';
import { Resource } from './resources';
import { Skill as Skills } from './skills';

const { AnsweringHeart, IlluminingHeart } = Resource;

/**
 * Hsin. What each line gives and costs is on the line (skills.ts). Answering Form: Basic 1-4, Skill (→ Stage 4), Intro
 * (Electro Flare mode → Stage 4,
 * Unison → Stage 3). Heavy at full Answering Heart: Realm Wanderer, then Realm Protector (Resolution of Wishes), which
 * unlocks Formshift. Liberation: Formshift → Illumining Form, Heart Manifest. Illumining Form: Basic 1-3 (Stage 1 places
 * a Modular Heartlock, Stage 2 / Heavy / Skill collapse it), Skill at full Illumining Heart: Pillars Aligned → Mechanism
 * Dominion (Basic: Pillars Aligned 1-4, spending Illumining Heart). At 0: Heavy is Beholding, then Stilling All Horizons,
 * ending Dominion and unlocking Pillars Across Heaven (Liberation, back to Answering Form). In Heart Manifest, Liberation
 * otherwise swaps form (Invoked Form). Unison mode: her Illumining Intro goes straight into Mechanism Dominion, full;
 * after an Answering Intro the next Formshift gives her Unison (5 s, not timed: kept until she's switched out); an Intro
 * that's a Unison Response (or with Source Intent) is Manifold Unison.
 */
export function hsinMachine(c: Character, sequence = 0, modes: Record<string, boolean | number> = {}): Machine {
  const Skill = atSequence(Skills, sequence);
  const g = genericMachine(c);
  const unison = Number(modes[ResonanceMode.key] ?? 0) === ResonanceMode.Unison.is;
  const R = (s: MachineState) => ({ answer: 0, illum: 0, dominion: 0, resolution: 0, law: 0, formshift: 0, manifest: 0, pillars: 0, heartlock: 0, bonus: 0, intent: 0, uniNext: 0, unison: 0, ...s.res });
  const ans = [Skill.BasicAttackAnsweringFormStage1, Skill.BasicAttackAnsweringFormStage2, Skill.BasicAttackAnsweringFormStage3, Skill.BasicAttackAnsweringFormStage4];
  const ill = [Skill.BasicAttackIlluminingFormStage1, Skill.BasicAttackIlluminingFormStage2, Skill.BasicAttackIlluminingFormStage3];
  const aligned = [Skill.BasicAttackIlluminingFormPillarsAlignedStage1, Skill.BasicAttackIlluminingFormPillarsAlignedStage2, Skill.BasicAttackIlluminingFormPillarsAlignedStage3, Skill.BasicAttackIlluminingFormPillarsAlignedStage4];
  const hints: Record<string, string> = {
    basic: 'Answering Form: Basic 1-4 · Illumining Form: Basic 1-3 (Stage 2 collapses the Modular Heartlock) · Mechanism Dominion: Pillars Aligned 1-4',
    heavy: 'Realm Wanderer / Protector at 100 Answering Heart (unlocks Formshift) · Beholding / Stilling All Horizons when Dominion spends all Illumining Heart',
    skill: 'Answering Form Skill (→ Stage 4) · Illumining Form Skill · Pillars Aligned at 300 Illumining Heart (Mechanism Dominion)',
    liberation: 'Formshift (after Realm Wanderer / Protector) · Pillars Across Heaven (after Beholding / Stilling) · otherwise swaps form in Heart Manifest',
  };
  return {
    buttons: BASE_BUTTONS.map((b) => ({ ...b, hint: hints[b.id] ?? b.hint })),
    exact: g.exact,
    // S2: entering combat restores 100 Answering Heart
    initial: () => ({ stage: 0, family: 'answer', form: 'answer', res: { [AnsweringHeart.key]: sequence >= 2 ? AnsweringHeart.max : 0 } }),
    swappedOut: (s) => ({ ...s, stage: 0, next: undefined, air: false }),
    gauges: (s) => {
      const r = R(s);
      const { get } = using(r);
      return s.form === 'illum' ? [gauge(IlluminingHeart, get(IlluminingHeart))] : [gauge(AnsweringHeart, get(AnsweringHeart))];
    },
    press: (s, b, option) => {
      const form = s.form ?? 'answer';
      // Unison mode: a Unison Response Intro is Manifold Unison and gives Source Intent; an Intro without one spends it for Manifold Unison
      const manifold = unison && (option === UNISON_RESPONSE || !!R(s).intent);
      const intent = unison ? (option === UNISON_RESPONSE ? 1 : 0) : 0;
      const r = R(s);
      const at = (f: string, patch: Partial<MachineState>, res: Record<string, number> = {}): MachineState => ({ stage: 0, family: f, form: f, air: false, ...patch, res: { ...r, ...res } });
      const m = (row: SkillLine, timing: TimingKind, events: GameEvent[], extra: Partial<Move> = {}) => mk(c, row.kind, [ref(row)], timing, events, extra);
      const { get, plus, set } = using(r);
      const answer = (line: SkillLine) => plus(AnsweringHeart, gainOf(line, AnsweringHeart));
      const illum = (n: number) => plus(IlluminingHeart, n);
      // the Modular Heartlock collapses on Stage 2 / Heavy / Skill: its hit, and once per Formshift its Illumining Heart (Electro Flare mode)
      const HEARTLOCK = Skill.BasicAttackIlluminingFormModularHeartlock;
      const collapse = () => (r.heartlock ? { rows: [ref(HEARTLOCK)], extra: !unison && !r.bonus ? gainOf(HEARTLOCK, IlluminingHeart, When.FirstCollapse) : 0 } : { rows: [], extra: 0 });
      if (form === 'illum') {
        if (b === Action.Basic && r.dominion) {
          const n = s.family === 'dominion' ? s.stage % 4 : 0;
          return { move: m(aligned[n], Action.Basic, [Action.Basic]), state: at('illum', { stage: n + 1, family: 'dominion' }, illum(-spendOf(aligned[n], IlluminingHeart))) };
        }
        if (b === Action.Basic) {
          const n = s.next !== undefined ? s.next : s.family === 'illum' ? s.stage % 3 : 0;
          const col = n === 1 ? collapse() : { rows: [], extra: 0 };
          return {
            move: mk(c, SkillKind.Normal, [ref(ill[n]), ...col.rows], Action.Basic, [Action.Basic]),
            state: at('illum', { stage: n + 1 }, { ...illum(gainOf(ill[n], IlluminingHeart) + col.extra), heartlock: n === 0 ? 1 : n === 1 ? 0 : r.heartlock, bonus: r.bonus || (col.extra ? 1 : 0) }),
          };
        }
        if (b === Action.Heavy) {
          if (r.dominion && get(IlluminingHeart) <= 0) {
            const stilling = !!r.law;
            const row = stilling ? Skill.HeavyAttackIlluminingFormStillingAllHorizons : Skill.HeavyAttackIlluminingFormBeholdingAllHorizons;
            return { move: m(row, Action.Heavy, [Action.Heavy], { special: true }), state: at('illum', {}, { dominion: 0, pillars: 1, law: stilling ? 0 : 1 }) };
          }
          const col = collapse();
          return { move: mk(c, SkillKind.Normal, [ref(Skill.HeavyAttackIlluminingForm), ...col.rows], Action.Heavy, [Action.Heavy]), state: at('illum', { next: 2 }, { ...illum(col.extra), heartlock: 0, bonus: r.bonus || (col.extra ? 1 : 0) }) };
        }
        if (b === Action.Skill) {
          if (!r.dominion && get(IlluminingHeart) >= IlluminingHeart.max) return { move: m(Skill.ResonanceSkillIlluminingFormPillarsAligned, Action.Skill, [Action.Skill], { special: true }), state: at('illum', { family: 'dominion' }, { dominion: 1 }) };
          const col = collapse();
          return { move: mk(c, SkillKind.Skill, [ref(Skill.ResonanceSkillIlluminingForm), ...col.rows], Action.Skill, [Action.Skill]), state: at('illum', {}, { ...illum(gainOf(Skill.ResonanceSkillIlluminingForm, IlluminingHeart) + col.extra), heartlock: 0, bonus: r.bonus || (col.extra ? 1 : 0) }) };
        }
        if (b === Action.Liberation) {
          if (r.pillars) {
            return { move: { ...mk(c, SkillKind.Liberation, [ref(Skill.PillarsAcrossHeaven)], Action.Liberation, [Action.Liberation], { cast: true, special: true }) }, state: at('answer', {}, { pillars: 0, manifest: 0, dominion: 0, ...set(IlluminingHeart, 0) }) };
          }
          return { move: { ...m(Skill.BasicAttackAnsweringFormStage2, Action.Basic, [Action.Basic]), label: 'Invoked Form: Answering (Basic Attack - Answering Form Stage 2)' }, state: at('answer', { stage: 2 }) };
        }
        if (b === Action.Intro) {
          const row = manifold ? Skill.IntroSkillIlluminingFormManifoldUnison : unison ? Skill.IntroSkillIlluminingFormInResonanceModeUnison : Skill.IntroSkillIlluminingFormInResonanceModeElectroFlare;
          return { move: m(row, Action.Intro, [Action.Intro], { cast: true }), state: unison ? at('illum', { family: 'dominion' }, { dominion: 1, ...illum(gainOf(row, IlluminingHeart)), intent }) : at('illum', {}, illum(gainOf(row, IlluminingHeart))) };
        }
        const out = g.press(s, b);
        return { move: out.move, state: b === Action.Echo || b === Action.Outro ? s : at('illum', {}) };
      }
      // Answering Form
      if (b === Action.Basic) {
        const n = s.next !== undefined ? s.next : s.family === 'answer' ? s.stage % 4 : 0;
        return { move: m(ans[n], Action.Basic, [Action.Basic]), state: at('answer', { stage: n + 1 }, answer(ans[n])) };
      }
      if (b === Action.Heavy) {
        if (get(AnsweringHeart) >= AnsweringHeart.max) {
          const protector = !!r.resolution;
          const row = protector ? Skill.HeavyAttackAnsweringFormRealmProtector : Skill.HeavyAttackAnsweringFormRealmWanderer;
          return { move: m(row, Action.Heavy, [Action.Heavy], { special: true }), state: at('answer', {}, { ...set(AnsweringHeart, 0), resolution: protector ? 0 : 1, formshift: r.manifest ? r.formshift : 1 }) };
        }
        return { move: m(Skill.HeavyAttackAnsweringForm, Action.Heavy, [Action.Heavy]), state: at('answer', { next: 1 }) };
      }
      if (b === Action.Skill) return { move: m(Skill.ResonanceSkillAnsweringForm, Action.Skill, [Action.Skill]), state: at('answer', { next: 3 }, answer(Skill.ResonanceSkillAnsweringForm)) };
      if (b === Action.Liberation) {
        if (r.manifest) return { move: { ...m(Skill.UpwardCutIlluminingForm, Action.Basic, [Action.Basic]), label: 'Invoked Form: Illumining (Upward Cut - Illumining Form)' }, state: at('illum', {}) };
        const warn = r.formshift ? undefined : 'Formshift unlocks after Realm Wanderer / Realm Protector';
        return {
          move: { ...mk(c, SkillKind.Liberation, [], Action.Liberation, [Action.Liberation], { cast: true, warn, named: 'Formshift', special: true }), label: 'Resonance Liberation - Formshift' },
          state: at('illum', {}, { formshift: 0, manifest: 1, ...set(IlluminingHeart, 0), heartlock: 0, bonus: 0, dominion: 0, unison: r.uniNext, uniNext: 0 }),
        };
      }
      if (b === Action.Intro) {
        const row = manifold ? Skill.IntroSkillAnsweringFormManifoldUnison : unison ? Skill.IntroSkillAnsweringFormInResonanceModeUnison : Skill.IntroSkillAnsweringFormInResonanceModeElectroFlare;
        // Unison mode: the next Formshift gives her Unison
        return { move: m(row, Action.Intro, [Action.Intro], { cast: true }), state: at('answer', { next: unison ? 2 : 3 }, { ...answer(row), intent, uniNext: unison ? 1 : 0 }) };
      }
      const out = g.press(s, b);
      return { move: out.move, state: b === Action.Echo || b === Action.Outro ? s : at('answer', {}) };
    },
  };
}
