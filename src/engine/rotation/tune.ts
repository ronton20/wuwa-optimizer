import type { GameData } from '../../data/types';
import { modeChoice } from '../effects';
import { Tune } from '../enums';
import { resonator, TUNE_KITS, TUNE_ROWS } from '../resonators';
import type { SkillLine } from '../resonators/define';
import type { Build } from '../types';
import type { Move } from './machine';

/**
 * Tune Break on the target (the game's Terms 100001-100005 and each Resonator's TuneBreak / Forte text):
 * - Shifting: hits of some lines inflict Tune Rupture - Shifting or Tune Strain - Shifting (a line's `shifts`); the
 *   latest one replaces the other. Lasts SHIFTING s.
 * - A Tune Break (the Tune Break button) on a target with Shifting turns it into Interfered:
 *   Tune Rupture - Interfered (8s): each Rupture responder in the team hits it with their response line, once every 8s;
 *   Tune Strain - Interfered (30s): +1 stack, up to 1 per Strain responder in the team (each one's text: "max stack
 *   limit … increased by 1"; base 0 is an estimate); Strain responders deal more DMG per stack (`strainResponse`).
 * - Not modelled: the Off-Tune Level (when a Tune Break is possible: the rotation says where it happens) and Tune Break
 *   DMG itself (not in the game data; a flat value from Tune Break Boost).
 * Kit rules kept here, from each kit's text:
 * - Aemeath (Tune Rupture mode): each response inflicts 10 Rupturous Trail (S6: 20; max 30, S6: 60; 30s). Seraphic Duet
 *   removes them (not the first one within 30s of Overdrive) for 5 Tune Rupture DMG instances (+10 in Stardust
 *   Resonance), +4% multiplier per stack removed; S6: the Duet inflicts 10 first; S2: +20% per instance on the same
 *   target, up to 5 (counted as the average over the instances).
 * - Qingxiao: Mindlock on the target (max 15, S2: 25): +1 each time Tune Strain - Interfered is inflicted, +1 more on
 *   Overlord / Calamity targets (To Know, To Banish; the default enemy is a boss), +3 (S2: 6) from Heavy Attack -
 *   Stringblade with Heaven's Clarity (the move's `tags.mindlock`), and her Gathered Mind (1 stack on entering combat):
 *   that many on the first damage dealt, once; on the first Tune Break on a target with Tune Strain - Shifting, 1 more
 *   Tune Strain - Interfered stack (S3: 2).
 * - Mornye: Heavy Attack - Inversion (`tags.observation`) puts Observation Marker on the target (30s); a Tune Break on it
 *   gives Interfered Marker (8s; S1: 20s and it counts without Interfered, and Inversion gives it too).
 *   The marker's DMG increase counts while the target also has Tune Rupture / Strain - Interfered.
 * - Denia (Tune Strain mode): her Shifting hits refresh Tune Strain - Interfered; S6: a Tune Break on a target with
 *   Tune Strain - Shifting inflicts 1 more stack (once every 3s).
 */

/** Aemeath's Tune Rupture DMG instances from Seraphic Duet (one row, hit 5 or 15 times). */
export const DUET_BONUS = 'Seraphic Duet Bonus DMG (Per Instance)';

/** Marks kits put on the target in Tune play (counted like Tune states). */
export const TuneMark = {
  Mindlock: 'Mindlock', RupturousTrail: 'Rupturous Trail', ObservationMarker: 'Observation Marker', InterferedMarker: 'Interfered Marker',
} as const;
export type TuneMark = Tune | (typeof TuneMark)[keyof typeof TuneMark];
export const TUNE_MARKS: TuneMark[] = [...Object.values(Tune), ...Object.values(TuneMark)];

/** Seconds: Shifting (Lynae's text: 25s; the others give none, estimate), Interfered (Terms), responses' cooldown. */
export const TUNE_SECONDS = { shifting: 25, ruptureInterfered: 8, strainInterfered: 30, response: 8, trail: 30, observation: 30, marker: 8, markerS1: 20 };

/** Who can put each kit mark on the target (for buffs timed by it). */
export const MARK_BY: Record<string, TuneMark[]> = {
  Qingxiao: [TuneMark.Mindlock], Aemeath: [TuneMark.RupturousTrail], Mornye: [TuneMark.ObservationMarker, TuneMark.InterferedMarker],
};

/** A hit a Tune rule deals for a teammate: a Rupture response, Aemeath's Duet instances (with stack levels). */
export interface TuneHit { by: number; line: SkillLine; times?: number; levels?: Record<string, number> }

interface Ctx { t: number; char: number; move: Move }

const inMode = (b: Build | undefined, mode?: { key: string; is: number }) => !mode || (!!b && modeChoice(mode.key, b.conditions) === mode.is);

export function tuneTracker(team: number[], builds: Record<number, Build | undefined>, data: GameData) {
  const name = (id: number) => data.characters.find((c) => c.id === id)?.name ?? '';
  const find = (n: string) => team.find((id) => name(id) === n);
  const seq = (id: number | undefined) => (id !== undefined ? builds[id]?.sequence ?? 0 : 0);
  const aem = find('Aemeath'), qing = find('Qingxiao'), mornye = find('Mornye'), denia = find('Denia');
  const aemMode = aem !== undefined && modeChoice('c.aem.mode', builds[aem]?.conditions ?? {}) === 1; // Tune Rupture
  const deniaStrain = denia !== undefined && modeChoice('c.den.mode', builds[denia]?.conditions ?? {}) === 1;
  // Qingxiao's inherents can be switched off in the skill tree (tree 4: Sea of Thought, 5: To Know, To Banish)
  const qOff = (i: number) => qing !== undefined && !!builds[qing]?.nodesOff?.includes(i);
  const strainLimit = team.filter((id) => { const k = TUNE_KITS[name(id)]?.strain; return k && inMode(builds[id], k.mode); }).length;

  const on = new Map<TuneMark, { stacks: number; until: number }>();
  const lastResponse = new Map<number, number>();
  let gathered = qing !== undefined && !qOff(4) ? 1 : 0; // Gathered Mind stacks not yet used on the target
  let gatheredStrain = qing !== undefined && !qOff(4); // its extra Tune Strain - Interfered, once per target
  let lastDeniaS6 = -Infinity;
  let trailFreeUntil = -Infinity;

  const stacks = (m: TuneMark, t: number): number => {
    const x = on.get(m);
    if (!x || t > x.until) return 0;
    if (m === TuneMark.InterferedMarker && seq(mornye) < 1 && !stacks(Tune.RuptureInterfered, t) && !stacks(Tune.StrainInterfered, t)) return 0;
    return x.stacks;
  };
  const set = (m: TuneMark, n: number, until: number) => (n > 0 ? on.set(m, { stacks: n, until }) : on.delete(m));
  const mindlock = (t: number, n: number) => { if (qing !== undefined) set(TuneMark.Mindlock, Math.min(seq(qing) >= 2 ? 25 : 15, stacks(TuneMark.Mindlock, t) + n), Infinity); };

  /** What this move does to the target's Tune states; `applied` = marks inflicted (for buffs), `hits` = extra hits. */
  const step = ({ t, char, move }: Ctx): { applied: { s: TuneMark; by: number }[]; hits: TuneHit[] } => {
    const applied: { s: TuneMark; by: number }[] = [];
    const hits: TuneHit[] = [];
    const b = builds[char];
    const table = TUNE_ROWS[name(char)] ?? {};
    const shift = move.rows.flatMap((r) => table[`${r.skillKind}|${r.row}`] ?? []).find((x) => inMode(b, x.mode));
    if (shift) {
      on.delete(shift.state === Tune.RuptureShifting ? Tune.StrainShifting : Tune.RuptureShifting);
      set(shift.state, 1, t + TUNE_SECONDS.shifting);
      applied.push({ s: shift.state, by: char });
      // Denia in Tune Strain mode: her Shifting hits reset Tune Strain - Interfered's duration
      if (char === denia && deniaStrain && stacks(Tune.StrainInterfered, t)) set(Tune.StrainInterfered, stacks(Tune.StrainInterfered, t), t + TUNE_SECONDS.strainInterfered);
    }
    // Gathered Mind: the team's first damage inflicts that much Mindlock
    if (gathered && move.rows.length) { mindlock(t, gathered); gathered = 0; applied.push({ s: TuneMark.Mindlock, by: qing! }); }
    if (move.tags?.mindlock) { mindlock(t, move.tags.mindlock); applied.push({ s: TuneMark.Mindlock, by: char }); }
    if (move.tags?.observation && char === mornye) {
      set(TuneMark.ObservationMarker, 1, t + TUNE_SECONDS.observation);
      if (seq(mornye) >= 1) set(TuneMark.InterferedMarker, 1, t + TUNE_SECONDS.markerS1);
      applied.push({ s: TuneMark.ObservationMarker, by: char });
    }

    if (move.events.includes('tuneBreak')) {
      if (stacks(Tune.RuptureShifting, t)) {
        on.delete(Tune.RuptureShifting);
        set(Tune.RuptureInterfered, 1, t + TUNE_SECONDS.ruptureInterfered);
        applied.push({ s: Tune.RuptureInterfered, by: char });
        for (const id of team) {
          const k = TUNE_KITS[name(id)]?.rupture;
          if (!k || !builds[id] || !inMode(builds[id], k.mode) || t - (lastResponse.get(id) ?? -Infinity) < TUNE_SECONDS.response) continue;
          lastResponse.set(id, t);
          hits.push({ by: id, line: k.line });
          if (aemMode) {
            const s6 = seq(aem) >= 6;
            set(TuneMark.RupturousTrail, Math.min(s6 ? 60 : 30, stacks(TuneMark.RupturousTrail, t) + (s6 ? 20 : 10)), t + TUNE_SECONDS.trail);
          }
        }
      }
      if (stacks(Tune.StrainShifting, t)) {
        on.delete(Tune.StrainShifting);
        let n = 1;
        if (gatheredStrain) { n += seq(qing) >= 3 ? 2 : 1; gatheredStrain = false; }
        if (deniaStrain && seq(denia) >= 6 && t - lastDeniaS6 >= 3) { n += 1; lastDeniaS6 = t; }
        set(Tune.StrainInterfered, Math.min(strainLimit, stacks(Tune.StrainInterfered, t) + n), t + TUNE_SECONDS.strainInterfered);
        if (stacks(Tune.StrainInterfered, t)) applied.push({ s: Tune.StrainInterfered, by: char });
        // Mindlock: 1 per infliction, +1 more on bosses (To Know, To Banish)
        if (qing !== undefined) mindlock(t, qOff(5) ? 1 : 2);
      }
      if (stacks(TuneMark.ObservationMarker, t)) set(TuneMark.InterferedMarker, 1, t + (seq(mornye) >= 1 ? TUNE_SECONDS.markerS1 : TUNE_SECONDS.marker));
    }

    // Overdrive: the next Seraphic Duet within 30s keeps the Rupturous Trail
    if (char === aem && move.tags?.overdrive) trailFreeUntil = t + 30;
    // Aemeath's Seraphic Duet: Tune Rupture DMG instances from the Rupturous Trail it removes
    if (char === aem && aemMode && move.tags?.duet) {
      const s6 = seq(aem) >= 6;
      if (s6) set(TuneMark.RupturousTrail, Math.min(60, stacks(TuneMark.RupturousTrail, t) + 10), t + TUNE_SECONDS.trail);
      const trail = stacks(TuneMark.RupturousTrail, t);
      const count = 5 + (move.tags.stardust ? 10 : 0);
      // S2: +20% per instance already landed on the target, up to 5: the average stacks over the instances
      const s2 = Array.from({ length: count }, (_, k) => Math.min(k, 5)).reduce((a, x) => a + x, 0) / count;
      const line = resonator('Aemeath')?.skills?.find((l) => l.label === DUET_BONUS);
      if (line) hits.push({ by: char, line, times: count, levels: { 'c.aem.trail': trail, 'c.aem.s2.trail': seq(aem) >= 2 ? s2 : 0 } });
      if (t > trailFreeUntil) on.delete(TuneMark.RupturousTrail);
      else trailFreeUntil = -Infinity; // the first Duet after Overdrive keeps them; the next one doesn't
    }
    return { applied, hits };
  };

  return { step, stacks, has: (m: TuneMark, t: number) => stacks(m, t) > 0 };
}
