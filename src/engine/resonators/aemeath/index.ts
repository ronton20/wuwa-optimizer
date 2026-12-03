import type { Resonator } from '../types';
import { Skill } from './skills';
import { buffs } from './buffs';
import { team } from './team';
import { ResonanceMode } from './enums';
import { Resource } from './resources';
import { aemeathMachine } from './machine';

/** Aemeath: everything the calculator and the rotation simulator know about this Resonator. */
export const aemeath: Resonator = {
  name: 'Aemeath',
  verified: false, // checked against in-game numbers
  skills: Object.values(Skill), // every damage line: skills.ts
  resources: Object.values(Resource), // what the machine tracks: resources.ts
  buffs, // own general buffs (Buffs tab): buffs.ts; one line's upgrades are on the line
  team, // what they give teammates (Team tab): team.ts
  machine: aemeathMachine, // rotation buttons: machine.ts
  tune: { rupture: { line: Skill.TuneRuptureResponseStarburst, mode: ResonanceMode.TuneRupture } },
  // shown on screen: parts of the kit that aren't in the numbers
  notModelled: [
    'Fusion Burst mode: Fusion Trail and the Fusion Burst it triggers (Negative Status damage not modelled for Fusion Burst)',
    'Sealed Trail (S1: Trail kept from defeated targets)',
    'Tune Break DMG itself (not in the game data)',
  ],
};
