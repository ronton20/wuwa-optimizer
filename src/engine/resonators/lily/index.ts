import type { Resonator } from '../types';
import { Skill } from './skills';
import { Resource } from './resources';
import { team } from './team';
import { lilyMachine } from './machine';

/** Lily: everything the calculator and the rotation simulator know about this Resonator. */
export const lily: Resonator = {
  name: 'Lily',
  verified: false, // checked against in-game numbers
  skills: Object.values(Skill), // every damage line: skills.ts
  resources: Object.values(Resource), // what the machine tracks: resources.ts
  team, // what they give teammates (Team tab): team.ts
  machine: lilyMachine, // rotation buttons: machine.ts
  // shown on screen: parts of the kit that aren't in the numbers
  notModelled: [
    'Healing and shields',
    'Dream Aroma / Silvered Dream (buffs for teammates — see the Team tab)',
    'Rotations: Dreambind hits during Slumberland; the once-per-20s Concerto limits (Woven Scent) aren’t timed',
  ],
};
