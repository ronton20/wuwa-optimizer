import { When } from './enums';
import type { Character } from '../../../data/types';
import { atSequence, gainOf, gauge, type SkillLine, using } from '../define';
import { mk, ref, genericMachine, BASE_BUTTONS, eventOf, UNISON_RESPONSE, type Machine, type MachineState, type Move, type RowRef, type Choice, type TimingKind } from '../../rotation/machine';
import { Action, SkillKind } from '../../enums';
import { Resource } from './resources';
import { Skill as Skills } from './skills';

const { Delusion } = Resource;
/** Blight Rain, Miasmic Thunder after her Unison Outro: a Thunder Crest a second while the incoming Resonator hits, up to 6 (estimate: all 6) */
const THUNDER_CRESTS = 6;

/**
 * Suoming. What each line gives and costs is on the line (skills.ts). Awakened Mind: Basic 1-3; Skill Rift Cleaver (→ Stage 2; pick: parried → + Crimson Gleam, → Stage 3);
 * at full Delusion Sealed Delusion → Deep Mind. Intro Flash Rift → Deep Mind. Deep Mind: Basic is Unfurled Canopy
 * 1-4; Heavy = holding Basic: after Stage 2 Whirling Thunder 1, then 2; after Stage 3, Stage 4. Skill: Rift Cleaver
 * (→ Stage 3; parried: + Crimson Gleam → Stage 4); at full Delusion Unforsaken Mind, then Basic or Skill is Engraved
 * Heart (→ Awakened Mind). Intro Thunder Rending (→ Whirling Thunder 2). Liberation (Deep Mind only): Delusion and
 * Unison. Rift Cleaver with Unison: Seal Master (spends Unison and Concerto; Unfurled Canopy gives some back
 * per stage, Stage 4 → Stage 2). Switching out with Unison: Outro (+ Thunder Crests ×6) and the incoming Intro.
 * Delusion per hit is in the game data (HitTerm.special[0]).
 */
export function suomingMachine(c: Character, sequence = 0): Machine {
  const Skill = atSequence(Skills, sequence);
  const g = genericMachine(c);
  const R = (s: MachineState) => ({ deep: 0, delusion: 0, unison: 0, seal: 0, engraved: 0, ...s.res });
  const awake = [Skill.BasicAttackStage1, Skill.BasicAttackStage2, Skill.BasicAttackStage3];
  const unf = [Skill.BasicAttackUnfurledCanopyStage1, Skill.BasicAttackUnfurledCanopyStage2, Skill.BasicAttackUnfurledCanopyStage3, Skill.BasicAttackUnfurledCanopyStage4];
  const wt = [Skill.BasicAttackUnfurledCanopyWhirlingThunderStage1, Skill.BasicAttackUnfurledCanopyWhirlingThunderStage2];
  const hints: Record<string, string> = {
    basic: 'Awakened Mind: Basic 1-3 · Deep Mind: Unfurled Canopy 1-4 · after Unforsaken Mind: Engraved Heart',
    heavy: 'Hold Basic (Deep Mind): after Stage 2 Whirling Thunder 1-2, after Stage 3 Stage 4',
    skill: 'Rift Cleaver (pick: parried → Crimson Gleam) · with Unison: Seal Master · at 800 Delusion: Sealed Delusion / Unforsaken Mind',
    liberation: 'Miasma Lock (Deep Mind): +200 Delusion, Unison (the next switch triggers her Outro and the Intro)',
  };
  return {
    buttons: BASE_BUTTONS.map((b) => ({ ...b, hint: hints[b.id] ?? b.hint })),
    exact: g.exact,
    initial: () => ({ stage: 0, family: 'awake', form: 'awake', res: {} }),
    // Seal Master ends when she's switched out
    swappedOut: (s) => ({ ...s, stage: 0, next: undefined, air: false, res: { ...R(s), seal: 0, engraved: 0 } }),
    gauges: (s) => [gauge(Delusion, Math.round(using(R(s)).get(Delusion)))],
    press: (s, b, option) => {
      const r = R(s);
      const deep = !!r.deep;
      const f = deep ? 'deep' : 'awake';
      const at = (patch: Partial<MachineState>, res: Partial<typeof r> = {}): MachineState => {
        const next = { ...r, ...res };
        const form = next.deep ? 'deep' : 'awake';
        return { stage: 0, family: form, form, air: false, ...patch, res: next };
      };
      const levels = { 'c.suo.seal': r.seal, 'c.suo.sealcd': r.seal, 'c.suo.s6cd': r.seal };
      const { get, plus, set } = using(r);
      const gain = (rows: RowRef[]) => plus(Delusion, rows.reduce((a, x) => a + (x.line ? gainOf(x.line, Delusion) : 0), 0));
      const N = (rows: SkillLine[], timing: TimingKind, patch: Partial<MachineState>, res: Record<string, number> = {}, extra: Partial<Move> = {}) => {
        const refs = rows.map((x) => ref(x));
        return { move: mk(c, SkillKind.Normal, refs, timing, [eventOf(timing)], { levels, ...extra }, r.seal ? When.SealMaster : undefined), state: at(patch, { ...gain(refs), ...res }) };
      };
      if (r.engraved && (b === Action.Basic || b === Action.Skill)) {
        const hold = (option ?? 0) === 1;
        const choice: Choice = { label: 'Engraved Heart', options: ['Press', 'Hold (the continuous hits too)'], value: hold ? 1 : 0 };
        const rows = [Skill.BasicAttackUmbralCanopyEngravedHeart, ...(hold ? [Skill.BasicAttackUmbralCanopyEngravedHeartHold] : [])].map((x) => ref(x));
        return { move: mk(c, SkillKind.Forte, rows, Action.Basic, [Action.Basic], { levels, choice, special: true }), state: at({}, { deep: 0, ...set(Delusion, 0), engraved: 0 }) };
      }
      if (b === Action.Basic && deep) {
        if (s.family === 'wt' && s.stage === 1) return N([wt[1]], Action.Basic, { stage: 2, family: 'wt' });
        const n = s.next !== undefined ? s.next : s.family === 'deep' ? s.stage % 4 : 0;
        // Seal Master: Stage 4 chains into Stage 2
        return N([unf[n]], Action.Basic, n === 3 && r.seal ? { next: 1 } : { stage: n + 1 });
      }
      if (b === Action.Basic) {
        const n = s.next !== undefined ? s.next : s.family === 'awake' ? s.stage % 3 : 0;
        return N([awake[n]], Action.Basic, { stage: n + 1 });
      }
      if (b === Action.Heavy) {
        if (!deep) return N([awake[s.family === 'awake' ? s.stage % 3 : 0]], Action.Basic, { stage: (s.family === 'awake' ? s.stage % 3 : 0) + 1 });
        if (s.family === 'wt' && s.stage === 1) return N([wt[1]], Action.Basic, { stage: 2, family: 'wt' });
        const at2 = s.family === 'deep' && s.next === undefined && s.stage === 2;
        if (at2) return N([wt[0]], Action.Basic, { stage: 1, family: 'wt' });
        if (s.family === 'deep' && s.next === undefined && s.stage === 3) return N([unf[3]], Action.Basic, r.seal ? { next: 1 } : { stage: 4 });
        // held from the start: Stage 1 and 2 in succession
        const held = N([unf[0], unf[1]], Action.Basic, { stage: 2 }, {}, {});
        return { ...held, move: { ...held.move, label: 'Basic Attack - Unfurled Canopy Stage 1-2 (held)' } };
      }
      if (b === Action.Skill) {
        if (get(Delusion) >= Delusion.max) {
          if (!deep) return { move: mk(c, SkillKind.Forte, [ref(Skill.ResonanceSkillFurledCanopySealedDelusion)], Action.Skill, [Action.Skill], { levels, special: true }), state: at({}, { deep: 1, ...set(Delusion, 0) }) };
          return { move: mk(c, SkillKind.Forte, [ref(Skill.ResonanceSkillUnfurledCanopyUnforsakenMind)], Action.Skill, [Action.Skill], { levels, special: true }), state: at({}, { engraved: 1 }) };
        }
        if (r.unison) {
          return { move: mk(c, SkillKind.Skill, [ref(Skill.ResonanceSkillFurledCanopyRiftCleaver)], Action.Skill, [Action.Skill], { cast: true, levels, special: true }, When.Unison), state: at({ next: deep ? 2 : 1 }, { unison: 0, ...set(Delusion, 0), seal: 1 }) };
        }
        const parried = (option ?? 0) === 1;
        const choice: Choice = { label: 'Rift Cleaver', options: ['Not attacked', 'Parried → Crimson Gleam'], value: parried ? 1 : 0 };
        const rows = [ref(Skill.ResonanceSkillFurledCanopyRiftCleaver), ...(parried ? [ref(Skill.ResonanceSkillUnfurledCanopyCrimsonGleam)] : [])];
        return { move: mk(c, SkillKind.Skill, rows, Action.Skill, [Action.Skill], { cast: true, levels, choice }), state: at({ next: parried ? (deep ? 3 : 2) : (deep ? 2 : 1) }, gain(rows)) };
      }
      if (b === Action.Liberation) {
        const warn = deep ? undefined : 'Resonance Liberation is only available in the Deep Mind state';
        return { move: mk(c, SkillKind.Liberation, [ref(Skill.ResonanceLiberationUmbralCanopyMiasmaLock)], Action.Liberation, [Action.Liberation], { cast: true, levels, warn }), state: at({ family: f }, { unison: 1, seal: 0, ...plus(Delusion, gainOf(Skill.ResonanceLiberationUmbralCanopyMiasmaLock, Delusion)) }) };
      }
      if (b === Action.Intro) {
        const uni = option === UNISON_RESPONSE;
        const row = deep ? (uni ? Skill.IntroSkillUnfurledCanopyWhirlingThunderUnison : Skill.IntroSkillUnfurledCanopyThunderRending)
          : uni ? Skill.IntroSkillFurledCanopySealedDelusionUnison : Skill.IntroSkillFurledCanopyFlashRift;
        const move = mk(c, SkillKind.Intro, [ref(row)], Action.Intro, [Action.Intro], { cast: true, levels });
        return { move, state: deep ? at({ stage: 1, family: 'wt' }, plus(Delusion, gainOf(row, Delusion))) : at({}, { deep: 1, ...set(Delusion, 0) }) };
      }
      if (b === Action.Outro && r.unison) {
        const o = g.press(s, Action.Outro).move;
        return { move: { ...o, rows: [...o.rows, ref(Skill.ResonanceLiberationBlightRainMiasmicThunder, { times: THUNDER_CRESTS })], label: `${o.label} + Thunder Crest ×${THUNDER_CRESTS}` }, state: s };
      }
      const out = g.press(s, b);
      return { move: out.move, state: b === Action.Echo || b === Action.Outro ? s : at({}) };
    },
  };
}
