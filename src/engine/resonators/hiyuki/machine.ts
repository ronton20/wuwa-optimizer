import type { Character } from '../../../data/types';
import { atSequence, gainOf, gauge, inflictsWhen, spendOf, using, type SkillLine } from '../define';
import { mk, ref, genericMachine, BASE_BUTTONS, type Machine, type MachineState, type Move, type Choice, type TimingKind, type GameEvent } from '../../rotation/machine';
import { Action, SkillKind } from '../../enums';
import { KitButton, Value, When } from './enums';
import { Resource } from './resources';
import { Skill as Skills } from './skills';

const { Dedication, Frostheart, FrosthardenIai, WhiteoutBitterfrost, SnowforgedBlade } = Resource;

/**
 * Hiyuki (checked against her in-game rotation). What each line gives and costs is on the line (skills.ts).
 * Present Self: Intro gives Dedication and chains into Basic 3 (its Dedication doubled after her Skill); Frost Splinter
 * at full Dedication unlocks Inward Vision, which enters Foreclaimed Self with its Frostharden Iai and its Frostheart.
 * Foreclaimed Self: Basics and skills restore Frostheart; Skill is Jade Cleave, then Petalfall right after it;
 * Iai costs Frostheart and turns 1 Frostharden Iai into 1 Whiteout Bitterfrost; Heavy at full Whiteout Bitterfrost
 * is Bitterfrost (+1 Snowforged Blade); Blade Liberation spends as many Blades as chosen and returns to Present Self.
 */
export function hiyukiMachine(c: Character, sequence = 0): Machine {
  const Skill = atSequence(Skills, sequence);
  const g = genericMachine(c);
  const present = [Skill.BasicAttackPresentSelfStage1, Skill.BasicAttackPresentSelfStage2, Skill.BasicAttackPresentSelfStage3];
  const fore = [Skill.BasicAttackForeclaimedSelfStage1, Skill.BasicAttackForeclaimedSelfStage2, Skill.BasicAttackForeclaimedSelfStage3, Skill.BasicAttackForeclaimedSelfStage4, Skill.BasicAttackForeclaimedSelfStage5];
  // state flags (not resources): enhanced = next Basic 3 after her Skill, ready = Inward Vision unlocked, bonus = S2
  // Jade Cleave / Petalfall left with +50 Frostheart, s1 = S1 Basics left that inflict Glacio Chafe, stance = Iai Stance
  const R = (s: MachineState) => ({ dedication: 0, frostheart: 0, iai: 0, bitterfrost: 0, blades: 0, enhanced: 0, ready: 0, bonus: 0, s1: 0, stance: 0, ...s.res });
  // Inherent: out of combat for 4s (the start of a fight) restores 1 Snowforged Blade; S2 makes it 3 and the next 2 Jade Cleave /
  // Petalfall restore 50 more Frostheart each
  const start: Record<string, number> = sequence >= 2 ? { [SnowforgedBlade.key]: 3, bonus: 2 } : { [SnowforgedBlade.key]: 1 };
  const m = (line: SkillLine, timing: TimingKind, events: GameEvent[], extra: Partial<Move> = {}) => mk(c, line.kind, [ref(line)], timing, events, extra);
  const hints: Record<string, string> = {
    basic: 'In the air: mid-air attacks (the last one plunges and lands)',
    heavy: 'Frost Splinter (Present Self, 300 Dedication) · thrust, or Bitterfrost at 3 Whiteout Bitterfrost (Foreclaimed Self, lands first)',
    skill: 'Present Self skill · Foreclaimed Self: Jade Cleave on the ground (launches her), Petalfall in the air',
    liberation: 'Inward Vision (enters Foreclaimed Self) · Blade Liberation (pick how many Snowforged Blades)',
  };
  return {
    buttons: [
      ...BASE_BUTTONS.slice(0, 4).map((b) => ({ ...b, hint: hints[b.id] })),
      BASE_BUTTONS[4],
      { id: KitButton.IaiStance, label: 'Iai Stance', kind: SkillKind.Forte, hint: 'Dodge after a Foreclaimed Self attack (or hold Skill after Jade Cleave / Petalfall) with 100+ Frostheart: Basic is then Iai (100 Frostheart; turns 1 Frostharden Iai into 1 Whiteout Bitterfrost)' },
    ],
    exact: g.exact,
    initial: () => ({ stage: 0, family: 'present', form: 'present', res: R({ stage: 0, family: '', res: start }) }),
    swappedOut: (s) => ({ stage: 0, family: s.form ?? 'present', form: s.form, res: { ...R(s), enhanced: 0, stance: 0 } }),
    gauges: (s) => {
      const { get } = using(R(s));
      return s.form === 'fore'
        ? [gauge(Frostheart, get(Frostheart)), gauge(FrosthardenIai, get(FrosthardenIai)), gauge(WhiteoutBitterfrost, get(WhiteoutBitterfrost)), gauge(SnowforgedBlade, get(SnowforgedBlade))]
        : [gauge(Dedication, get(Dedication)), gauge(SnowforgedBlade, get(SnowforgedBlade))];
    },
    press: (s, b, option) => {
      const form = s.form ?? 'present';
      const r = R(s);
      const { get, plus, set } = using(r);
      // moves land her unless they say otherwise (air: true); any move but Iai ends Iai Stance
      const keep = (patch: Partial<MachineState>, res: Record<string, number> = {}): MachineState => ({ stage: 0, family: form, form, air: false, ...patch, res: { ...r, stance: 0, ...res } });
      const IAI = Skill.BasicAttackIai;
      const iai = (warn?: string, linger = true) => {
        const left = plus(Frostheart, -spendOf(IAI, Frostheart));
        // with enough Frostheart left she stays in Iai Stance: Basic is Iai again
        const stance = linger && left[Frostheart.key] >= spendOf(IAI, Frostheart) ? 1 : 0;
        const turn = get(FrosthardenIai) > 0 ? { ...plus(FrosthardenIai, -spendOf(IAI, FrosthardenIai)), ...plus(WhiteoutBitterfrost, gainOf(IAI, WhiteoutBitterfrost)) } : {};
        return { move: m(IAI, Action.Forte, [Action.Basic, Action.Forte], { warn, chafe: get(FrosthardenIai) > 0 ? inflictsWhen(IAI, When.WithFrosthardenIai) : 0, frostbind: true, special: true }), state: keep({ air: !!s.air }, { ...left, stance, ...turn }) };
      };
      if (b === Action.Basic && r.stance && form === 'fore') return iai();
      if (b === Action.Basic && s.air) {
        // mid-air: Present Self plunges; Foreclaimed Self does 2 mid-air attacks, then the plunge lands her
        if (form === 'present') return { move: m(Skill.MidAirAttackPresentSelf, Action.Air, [Action.Basic]), state: keep({}) };
        const n = s.family === 'fore-air' ? s.stage : 0;
        const line = [Skill.MidAirAttackForeclaimedSelfStage1, Skill.MidAirAttackForeclaimedSelfStage2, Skill.MidAirPlungingAttackForeclaimedSelf][n];
        const fh = plus(Frostheart, gainOf(line, Frostheart));
        return { move: m(line, Action.Air, [Action.Basic]), state: n < 2 ? keep({ stage: n + 1, family: 'fore-air', air: true }, fh) : keep({}, fh) };
      }
      if (b === Action.Basic) {
        const list = form === 'fore' ? fore : present;
        const n = s.next !== undefined ? s.next : s.family === form ? s.stage % list.length : 0;
        // S1: after Inward Vision, Foreclaimed Basic 1 and 2 also inflict Glacio Chafe
        const s1 = form === 'fore' && n < 2 && (r.s1 ?? 0) > 0;
        if (form === 'fore') return { move: m(list[n], Action.Basic, [Action.Basic], s1 ? { chafe: inflictsWhen(list[n], When.S1AfterInwardVision) } : {}), state: keep({ stage: n + 1 }, { ...plus(Frostheart, gainOf(list[n], Frostheart)), ...(s1 ? { s1: r.s1 - 1 } : {}) }) };
        const ded = gainOf(list[n], Dedication, r.enhanced ? When.AfterResonanceSkill : undefined);
        return { move: m(list[n], Action.Basic, [Action.Basic]), state: keep({ stage: n + 1 }, ded ? { ...plus(Dedication, ded), enhanced: 0 } : {}) };
      }
      if (b === Action.Heavy) {
        if (form === 'fore') {
          const BITTERFROST = Skill.HeavyAttackBitterfrostForeclaimedSelf;
          return get(WhiteoutBitterfrost) >= spendOf(BITTERFROST, WhiteoutBitterfrost)
            ? { move: m(BITTERFROST, Action.Heavy, [Action.Heavy], { stopsClock: true, special: true }), state: keep({}, { ...set(WhiteoutBitterfrost, 0), ...plus(SnowforgedBlade, gainOf(BITTERFROST, SnowforgedBlade)) }) }
            // the thrust chains into Stage 2
            : { move: m(Skill.HeavyAttackForeclaimedSelf, Action.Heavy, [Action.Heavy]), state: keep({ next: 1 }, plus(Frostheart, gainOf(Skill.HeavyAttackForeclaimedSelf, Frostheart))) };
        }
        const SPLINTER = Skill.HeavyAttackFrostSplinterPresentSelf;
        const warn = get(Dedication) < spendOf(SPLINTER, Dedication) ? `Frost Splinter needs ${spendOf(SPLINTER, Dedication)} Dedication (has ${get(Dedication)})` : undefined;
        return { move: m(SPLINTER, Action.Heavy, [Action.Heavy], { warn, special: true }), state: keep({}, { ...set(Dedication, 0), ready: 1 }) };
      }
      if (b === Action.Skill) {
        if (form === 'fore') {
          // Jade Cleave on the ground launches her; in the air the Skill is Petalfall
          const line = s.air ? Skill.FrostblightPetalfall : Skill.FrostblightJadeCleave;
          const gain = { ...plus(Frostheart, gainOf(line, Frostheart, r.bonus > 0 ? When.S2NextSkills : undefined)), bonus: Math.max(0, r.bonus - 1) };
          return { move: m(line, Action.Skill, [Action.Skill]), state: keep(s.air ? {} : { air: true }, gain) };
        }
        return { move: m(Skill.ResonanceSkillPresentSelf, Action.Skill, [Action.Skill]), state: keep({ next: 2 }, { enhanced: 1 }) };
      }
      if (b === Action.Liberation) {
        if (form === 'fore') {
          const used = Math.min(get(SnowforgedBlade), option ?? get(SnowforgedBlade));
          const row = ref(Skill.ForeclaimingBladeLiberationBase, used ? { bonus: { row: Value.TotalForeclaimingBladeLiberationDMGIncreasePerSnowforgedBlade, times: used } } : {});
          const choice: Choice = { label: 'Snowforged Blades used', options: Array.from({ length: get(SnowforgedBlade) + 1 }, (_, i) => String(i)), value: used };
          return {
            move: { ...mk(c, SkillKind.Liberation, [row], Action.Liberation, [Action.Liberation], { cast: true, choice, special: true }), label: `Resonance Liberation - Foreclaiming: Blade Liberation (${used} Snowforged Blade${used === 1 ? '' : 's'})` },
            state: { stage: 0, family: 'present', form: 'present', res: { ...r, ...plus(SnowforgedBlade, -used), ...set(FrosthardenIai, 0), ...set(WhiteoutBitterfrost, 0), ...set(Dedication, 0), ...set(Frostheart, 0), stance: 0 } },
          };
        }
        const VISION = Skill.ForeclaimingInwardVision;
        const warn = r.ready ? undefined : 'Inward Vision becomes available after Frost Splinter';
        return { move: m(VISION, Action.Liberation, [Action.Liberation], { cast: true, warn, frostbind: true, special: true }), state: { stage: 0, family: 'fore', form: 'fore', res: { ...r, stance: 0, ready: 0, ...set(FrosthardenIai, gainOf(VISION, FrosthardenIai)), ...set(Dedication, 0), ...set(Frostheart, gainOf(VISION, Frostheart)), s1: sequence >= 1 ? 2 : 0 } } };
      }
      const noIai = form !== 'fore' ? 'Iai Stance is only in Foreclaimed Self' : get(Frostheart) < spendOf(IAI, Frostheart) ? `Iai Stance needs ${spendOf(IAI, Frostheart)} Frostheart (has ${get(Frostheart)})` : undefined;
      if (b === KitButton.IaiStance) {
        // a flash backward (Dodge, or holding Skill after Jade Cleave / Petalfall): no damage; she stays where she is
        return { move: { label: 'Iai Stance', kind: SkillKind.Forte, rows: [], timing: Action.Dodge, events: [], seconds: 0, warn: noIai, icon: 'E1', special: true }, state: { ...keep({ air: !!s.air }), res: { ...r, stance: 1 } } };
      }
      // older rotations pressed Iai directly: stance + Iai in one step, and the next Basic is a Basic again
      if (b === KitButton.Iai) return iai(noIai, false);
      if (b === Action.Intro) {
        return { move: mk(c, SkillKind.Intro, [ref(Skill.Frostedge)], Action.Intro, [Action.Intro], { cast: true }), state: keep({ next: form === 'fore' ? 1 : 2 }, form === 'present' ? plus(Dedication, gainOf(Skill.Frostedge, Dedication)) : {}) };
      }
      return g.press(s, b);
    },
  };
}
