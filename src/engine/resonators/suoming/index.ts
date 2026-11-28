import type { Resonator } from '../types';
import { Skill } from './skills';
import { Resource } from './resources';
import { buffs } from './buffs';
import { team } from './team';
import { suomingMachine } from './machine';

/** Suoming: everything the calculator and the rotation simulator know about this Resonator. */
export const suoming: Resonator = {
  name: 'Suoming',
  verified: false, // checked against in-game numbers
  skills: Object.values(Skill), // every damage line: skills.ts
  resources: Object.values(Resource), // what the machine tracks: resources.ts
  buffs, // own general buffs (Buffs tab): buffs.ts; one line's upgrades are on the line
  team, // what they give teammates (Team tab): team.ts
  machine: suomingMachine, // rotation buttons: machine.ts
  // shown on screen: parts of the kit that aren't in the numbers
  notModelled: [
    'Unison Boon for teammates beyond Suoming herself',
    'Aligned Seals / S2 Outro buffs (see the Team tab)',
    'Rotations: Unison’s 5 s and Seal Master’s 12 s aren’t timed (kept until the switch); Thunder Crests count all 6 (estimate)',
  ],
  teamNotModelled: [
    'Unison Boon (only for Resonators that can trigger Unison Response)',
  ],
};
