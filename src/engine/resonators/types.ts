import type { Character } from '../../data/types';
import type { Machine, TimingKind } from '../rotation/machine';
import type { Resource, SkillLine, TuneKit } from './define';
import type { Effect } from '../types';

/** One of a Resonator's own buffs. `seq` = sequence that unlocks it (0 = base kit); `maxSeq` = a later one replaces it. */
export interface KitEffect extends Effect {
  seq: number;
  maxSeq?: number;
  /** it also reaches teammates when this Resonator is in the team */
  team?: boolean;
}

/** What a Resonator gives the on-field Resonator as a teammate. `onlyFor`: only this on-field Resonator gets it. */
export interface TeamEffect extends Effect {
  seq: number;
  onlyFor?: string;
}

/**
 * Action times measured from the owner's gameplay recordings (skill `model-character-timings`), in seconds from one
 * input to the next, for what has no skill line (a line's own time is its `seconds` in skills.ts): `kinds` for every
 * move of that kind (switching in: intro), `moves` by the label the rotation screen shows (Jump). Anything without a
 * time falls back to the machine's estimate, then DEFAULT_TIMES (rotation/timing.ts).
 */
export interface RecordedTimes {
  kinds?: Partial<Record<TimingKind, number>>;
  moves?: Record<string, number>;
  /** where the numbers came from: recording file name and date */
  source: string;
}

/** Builds a Resonator's rotation machine for a sequence and the build's Resonance Mode picks ("….mode" conditions). */
export type MachineFactory = (c: Character, sequence?: number, modes?: Record<string, boolean | number>) => Machine;

/**
 * Everything the engine knows about one Resonator, in one place (resonators/<name>/index.ts).
 * Copy resonators/_template to add one, then list it in resonators/index.ts.
 */
export interface Resonator {
  /** exact in-game name (matches the game data) */
  name: string;
  /** the kit has been checked against in-game numbers; false shows a note in the Buffs tab */
  verified: boolean;
  /** signature weapon (not in the game data) */
  signatureWeapon?: string;
  /** every damage line with its data, resources, Negative Statuses, time, icon: skills.ts (`Object.values(Skill)`) */
  skills?: SkillLine[];
  /** their resources (Frostheart, Ring of Chainsaw…): resources.ts */
  resources?: Resource[];
  /** own general buffs (Crit. DMG, all-attribute DMG, element DMG, team-wide sequences): buffs.ts. Buffs for one
   * skill line are on the line (skills.ts `upgrades`) */
  buffs?: KitEffect[];
  /** buffs for teammates: team.ts */
  team?: TeamEffect[];
  /** how they take part in Tune Break: their Rupture response line, whether they respond to Tune Strain */
  tune?: TuneKit;
  /** rotation machine: machine.ts (without one, the generic machine is used) */
  machine?: MachineFactory;
  /** measured times of what has no skill line (per kind of action, Jump), and where they came from */
  timings?: RecordedTimes;
  /** shown on screen: parts of the kit that aren't in the numbers */
  notModelled?: string[];
  /** shown in the Team tab: parts of their team buffs that aren't in the numbers */
  teamNotModelled?: string[];
}
